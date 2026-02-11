from datetime import datetime
from app import db

class LoanAccount(db.Model):
    """Loan account model with 15+ fields for token optimization demo"""
    __tablename__ = 'loan_accounts'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    loan_account_id = db.Column(db.String(20), unique=True, nullable=False, index=True)
    loan_type = db.Column(db.String(50), nullable=False)
    tenure = db.Column(db.String(20), nullable=False)
    
    # Additional fields (15+ total for token optimization demo)
    sanctioned_amount = db.Column(db.Float, nullable=False)
    disbursed_amount = db.Column(db.Float, nullable=False)
    interest_rate = db.Column(db.Float, nullable=False)
    emi_amount = db.Column(db.Float, nullable=False)
    principal_pending = db.Column(db.Float, nullable=False)
    interest_pending = db.Column(db.Float, nullable=False)
    last_payment_date = db.Column(db.Date)
    next_payment_date = db.Column(db.Date)
    account_status = db.Column(db.String(20), default='Active')
    branch_code = db.Column(db.String(10))
    ifsc_code = db.Column(db.String(15))
    nominee = db.Column(db.String(100))
    created_date = db.Column(db.Date)
    last_modified_date = db.Column(db.Date)
    internal_audit_code = db.Column(db.String(50))
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict_full(self):
        """Returns all 15+ fields (before token optimization)"""
        return {
            'loanAccountId': self.loan_account_id,
            'loanType': self.loan_type,
            'tenure': self.tenure,
            'sanctionedAmount': self.sanctioned_amount,
            'disbursedAmount': self.disbursed_amount,
            'interestRate': self.interest_rate,
            'emiAmount': self.emi_amount,
            'principalPending': self.principal_pending,
            'interestPending': self.interest_pending,
            'lastPaymentDate': self.last_payment_date.isoformat() if self.last_payment_date else None,
            'nextPaymentDate': self.next_payment_date.isoformat() if self.next_payment_date else None,
            'accountStatus': self.account_status,
            'branchCode': self.branch_code,
            'ifscCode': self.ifsc_code,
            'nominee': self.nominee,
            'createdDate': self.created_date.isoformat() if self.created_date else None,
            'lastModifiedDate': self.last_modified_date.isoformat() if self.last_modified_date else None,
            'internalAuditCode': self.internal_audit_code
        }
    
    def to_dict_projected(self):
        """Returns only 3 fields (after token optimization)"""
        return {
            'loanAccountId': self.loan_account_id,
            'loanType': self.loan_type,
            'tenure': self.tenure
        }
    
    def to_dict(self):
        """Alias for to_dict_full"""
        return self.to_dict_full()
    
    def __repr__(self):
        return f'<LoanAccount {self.loan_account_id}>'
