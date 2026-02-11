# Import all models for easy access
from app.models.user import User
from app.models.otp_session import OTPSession
from app.models.loan_account import LoanAccount
from app.models.csat_feedback import CSATFeedback

__all__ = ['User', 'OTPSession', 'LoanAccount', 'CSATFeedback']
