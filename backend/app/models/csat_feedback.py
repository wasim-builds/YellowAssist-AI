from datetime import datetime
from app import db

class CSATFeedback(db.Model):
    """CSAT feedback model"""
    __tablename__ = 'csat_feedback'
    
    id = db.Column(db.Integer, primary_key=True)
    phone_number = db.Column(db.String(10), nullable=False)
    rating = db.Column(db.String(20), nullable=False)  # Good, Average, Bad
    feedback_text = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'phoneNumber': self.phone_number,
            'rating': self.rating,
            'feedbackText': self.feedback_text,
            'createdAt': self.created_at.isoformat()
        }
    
    def __repr__(self):
        return f'<CSATFeedback {self.id} - {self.rating}>'
