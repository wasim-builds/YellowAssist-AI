from datetime import date
from app import db
from app.models.user import User
from app.models.loan_account import LoanAccount

def seed_database():
    """Seed database with mock data for testing"""
    
    # Check if data already exists
    if User.query.first():
        print("Database already seeded. Skipping...")
        return
    
    print("Seeding database with mock data...")
    
    # Create test user
    user = User(
        phone_number='9876543210',
        dob=date(1990, 1, 15)
    )
    db.session.add(user)
    db.session.commit()
    
    # Create loan accounts for the user
    loan_accounts = [
        LoanAccount(
            user_id=user.id,
            loan_account_id='LA001234567',
            loan_type='Home Loan',
            tenure='20 years',
            sanctioned_amount=5000000,
            disbursed_amount=5000000,
            interest_rate=8.5,
            emi_amount=43000,
            principal_pending=4500000,
            interest_pending=250000,
            last_payment_date=date(2026, 1, 15),
            next_payment_date=date(2026, 2, 15),
            account_status='Active',
            branch_code='YB001',
            ifsc_code='YELB0001234',
            nominee='Jane Doe',
            created_date=date(2020, 2, 15),
            last_modified_date=date(2026, 1, 15),
            internal_audit_code='AUD-2026-001234'
        ),
        LoanAccount(
            user_id=user.id,
            loan_account_id='LA009876543',
            loan_type='Personal Loan',
            tenure='5 years',
            sanctioned_amount=500000,
            disbursed_amount=500000,
            interest_rate=12.5,
            emi_amount=11200,
            principal_pending=350000,
            interest_pending=45000,
            last_payment_date=date(2026, 1, 10),
            next_payment_date=date(2026, 2, 10),
            account_status='Active',
            branch_code='YB002',
            ifsc_code='YELB0002345',
            nominee='John Doe',
            created_date=date(2023, 6, 10),
            last_modified_date=date(2026, 1, 10),
            internal_audit_code='AUD-2026-009876'
        ),
        LoanAccount(
            user_id=user.id,
            loan_account_id='LA005555555',
            loan_type='Car Loan',
            tenure='7 years',
            sanctioned_amount=800000,
            disbursed_amount=800000,
            interest_rate=9.5,
            emi_amount=13500,
            principal_pending=600000,
            interest_pending=75000,
            last_payment_date=date(2026, 1, 20),
            next_payment_date=date(2026, 2, 20),
            account_status='Active',
            branch_code='YB003',
            ifsc_code='YELB0003456',
            nominee='Sarah Doe',
            created_date=date(2022, 3, 20),
            last_modified_date=date(2026, 1, 20),
            internal_audit_code='AUD-2026-005555'
        )
    ]
    
    for account in loan_accounts:
        db.session.add(account)
    
    db.session.commit()
    
    print(f"✅ Database seeded successfully!")
    print(f"   - Created user: {user.phone_number}")
    print(f"   - Created {len(loan_accounts)} loan accounts")
