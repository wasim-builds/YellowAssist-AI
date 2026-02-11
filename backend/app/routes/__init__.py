# Import all routes for easy access
from app.routes.auth import auth_bp
from app.routes.loans import loans_bp
from app.routes.chat import chat_bp
from app.routes.csat import csat_bp

__all__ = ['auth_bp', 'loans_bp', 'chat_bp', 'csat_bp']
