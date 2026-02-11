from datetime import datetime
from app import db

class User(db.Model):
    """User model for authentication"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    phone_number = db.Column(db.String(10), unique=True, nullable=False, index=True)
    dob = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    loan_accounts = db.relationship('LoanAccount', backref='user', lazy=True, cascade='all, delete-orphan')
    otp_sessions = db.relationship('OTPSession', backref='user', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'phoneNumber': self.phone_number,
            'dob': self.dob.isoformat(),
            'createdAt': self.created_at.isoformat()
        }
    
    def __repr__(self):
        return f'<User {self.phone_number}>'
