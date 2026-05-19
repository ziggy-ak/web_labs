import os
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, send_file, abort, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_sqlalchemy import SQLAlchemy
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__, static_folder='build', static_url_path='')
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'super-secret-key-change-this-on-server'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=1)

UPLOAD_FOLDER = 'uploads'
THUMB_FOLDER = 'thumbnails'
ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm'}
ALLOWED_IMAGE_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['THUMB_FOLDER'] = THUMB_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(THUMB_FOLDER, exist_ok=True)

db = SQLAlchemy(app)
jwt = JWTManager(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Video(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, default='')
    filename = db.Column(db.String(200), nullable=False)
    thumbnail = db.Column(db.String(200), default='')
    file_path = db.Column(db.String(300), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)

class Like(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    video_id = db.Column(db.Integer, db.ForeignKey('video.id'), nullable=False)

class Comment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    video_id = db.Column(db.Integer, db.ForeignKey('video.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

with app.app_context():
    db.create_all()

def allowed_file(filename, type='video'):
    if type == 'video':
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
    else:
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_IMAGE_EXTENSIONS

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if not username or not email or not password:
        return jsonify({'message': 'Все поля обязательны'}), 400
    
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Пользователь с такой почтой уже существует'}), 409
    
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Пользователь с таким ником уже существует'}), 409
    
    hashed = generate_password_hash(password)
    new_user = User(username=username, email=email, password_hash=hashed)
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'message': 'Регистрация успешна'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'message': 'Неверный email или пароль'}), 401
    
    access_token = create_access_token(identity=str(user.id))
    return jsonify({'access_token': access_token, 'username': user.username, 'user_id': user.id}), 200

@app.route('/api/videos/upload', methods=['POST'])
@jwt_required()
def upload_video():
    try:
        current_user_id = int(get_jwt_identity())
        
        if 'video' not in request.files:
            return jsonify({'message': 'Файл не найден'}), 400
        
        file = request.files['video']
        title = request.form.get('title', 'Без названия')
        description = request.form.get('description', '')
        
        thumbnail = ''
        if 'thumbnail' in request.files:
            thumb_file = request.files['thumbnail']
            if thumb_file and allowed_file(thumb_file.filename, 'image'):
                thumb_filename = secure_filename(thumb_file.filename)
                name, ext = os.path.splitext(thumb_filename)
                safe_thumb = f"thumb_{datetime.utcnow().timestamp()}{ext}"
                thumb_path = os.path.join(app.config['THUMB_FOLDER'], safe_thumb)
                thumb_file.save(thumb_path)
                thumbnail = safe_thumb
        
        if file.filename == '':
            return jsonify({'message': 'Файл не выбран'}), 400
        
        if not allowed_file(file.filename, 'video'):
            return jsonify({'message': 'Неподдерживаемый формат видео'}), 400
        
        filename = secure_filename(file.filename)
        name, ext = os.path.splitext(filename)
        safe_filename = f"{name}_{datetime.utcnow().timestamp()}{ext}"
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], safe_filename)
        file.save(file_path)
        
        new_video = Video(
            title=title,
            description=description,
            filename=safe_filename,
            thumbnail=thumbnail,
            file_path=file_path,
            user_id=current_user_id
        )
        db.session.add(new_video)
        db.session.commit()
        
        return jsonify({'message': 'Видео загружено', 'video_id': new_video.id}), 201
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/videos', methods=['GET'])
def list_videos():
    videos = Video.query.order_by(Video.uploaded_at.desc()).all()
    result = []
    for v in videos:
        user = User.query.get(v.user_id)
        likes_count = Like.query.filter_by(video_id=v.id).count()
        result.append({
            'id': v.id,
            'title': v.title,
            'description': v.description,
            'thumbnail': f"/api/thumbnails/{v.thumbnail}" if v.thumbnail else None,
            'uploaded_at': v.uploaded_at.isoformat(),
            'uploaded_by': user.username if user else 'unknown',
            'uploaded_by_email': user.email if user else 'unknown',
            'likes': likes_count
        })
    return jsonify(result), 200

@app.route('/api/thumbnails/<filename>', methods=['GET'])
def get_thumbnail(filename):
    return send_file(os.path.join(app.config['THUMB_FOLDER'], filename))

@app.route('/api/videos/<int:video_id>/stream', methods=['GET'])
def stream_video(video_id):
    video = Video.query.get_or_404(video_id)
    path = video.file_path
    if not os.path.exists(path):
        abort(404)
    return send_file(path, conditional=True, mimetype='video/mp4')

@app.route('/api/videos/<int:video_id>', methods=['GET'])
def get_video_info(video_id):
    video = Video.query.get_or_404(video_id)
    user = User.query.get(video.user_id)
    likes_count = Like.query.filter_by(video_id=video_id).count()
    return jsonify({
        'id': video.id,
        'title': video.title,
        'description': video.description,
        'thumbnail': f"/api/thumbnails/{video.thumbnail}" if video.thumbnail else None,
        'likes': likes_count,
        'uploaded_at': video.uploaded_at.isoformat(),
        'uploaded_by': user.username if user else 'unknown',
        'uploaded_by_email': user.email if user else 'unknown',
        'url': f"/api/videos/{video_id}/stream"
    }), 200

@app.route('/api/videos/<int:video_id>/like', methods=['POST'])
@jwt_required()
def like_video(video_id):
    user_id = int(get_jwt_identity())
    existing = Like.query.filter_by(user_id=user_id, video_id=video_id).first()
    if existing:
        db.session.delete(existing)
        db.session.commit()
        return jsonify({'liked': False}), 200
    else:
        new_like = Like(user_id=user_id, video_id=video_id)
        db.session.add(new_like)
        db.session.commit()
        return jsonify({'liked': True}), 200

@app.route('/api/videos/<int:video_id>/comments', methods=['GET'])
def get_comments(video_id):
    comments = Comment.query.filter_by(video_id=video_id).order_by(Comment.created_at.desc()).all()
    result = []
    for c in comments:
        user = User.query.get(c.user_id)
        result.append({
            'id': c.id,
            'text': c.text,
            'user': user.username if user else 'unknown',
            'user_email': user.email if user else 'unknown',
            'created_at': c.created_at.isoformat()
        })
    return jsonify(result), 200

@app.route('/api/videos/<int:video_id>/comments', methods=['POST'])
@jwt_required()
def add_comment(video_id):
    user_id = int(get_jwt_identity())
    data = request.get_json()
    text = data.get('text', '')
    if not text.strip():
        return jsonify({'message': 'Комментарий пуст'}), 400
    comment = Comment(text=text, user_id=user_id, video_id=video_id)
    db.session.add(comment)
    db.session.commit()
    return jsonify({'message': 'ok'}), 201

# ОТДАЧА REACT-ФРОНТЕНДА (ВАЖНО ДЛЯ ХОСТИНГА)
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react(path):
    if path != "" and os.path.exists(os.path.join('build', path)):
        return send_from_directory('build', path)
    else:
        return send_from_directory('build', 'index.html')

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)