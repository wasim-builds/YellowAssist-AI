from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_session import Session

db = SQLAlchemy()
session = Session()

def create_app():
    """Application factory pattern"""
    app = Flask(__name__)
    
    # Load configuration
    from app.config import Config
    app.config.from_object(Config)
    
    # Initialize extensions
    db.init_app(app)
    CORS(app, origins=Config.CORS_ORIGINS, supports_credentials=True)
    session.init_app(app)
    
    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.loans import loans_bp
    from app.routes.chat import chat_bp
    from app.routes.csat import csat_bp
    
    app.register_blueprint(auth_bp)
    app.register_blueprint(loans_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(csat_bp)
    
    # Create database tables
    with app.app_context():
        db.create_all()
        # Seed database with mock data
        from app.utils.seed_data import seed_database
        seed_database()
    
    return app
