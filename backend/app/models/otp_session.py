from datetime import datetime, timedelta
from app import db
from app.config import Config

class OTPSession(db.Model):
    """OTP session model for authentication"""
    __tablename__ = 'otp_sessions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    otp_code = db.Column(db.String(4), nullable=False)
    attempts = db.Column(db.Integer, default=0)
    is_verified = db.Column(db.Boolean, default=False)
    expires_at = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def is_expired(self):
        """Check if OTP has expired"""
        return datetime.utcnow() > self.expires_at
    
    def can_retry(self):
        """Check if user can retry OTP"""
        return self.attempts < Config.OTP_MAX_ATTEMPTS
    
    def to_dict(self):
        return {
            'id': self.id,
            'userId': self.user_id,
            'attempts': self.attempts,
            'isVerified': self.is_verified,
            'expiresAt': self.expires_at.isoformat(),
            'createdAt': self.created_at.isoformat()
        }
    
    def __repr__(self):
        return f'<OTPSession {self.id} - User {self.user_id}>'
