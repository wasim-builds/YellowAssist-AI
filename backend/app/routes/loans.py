from flask import Blueprint, request, jsonify, session
from app import db
from app.models.loan_account import LoanAccount
from app.models.user import User
from app.services.token_optimizer import TokenOptimizer

loans_bp = Blueprint('loans', __name__, url_prefix='/api')

@loans_bp.route('/loan-accounts', methods=['GET'])
def get_loan_accounts():
    """
    Get loan accounts with TOKEN OPTIMIZATION.
    This demonstrates the 'Middle-man Instruction' / 'Projection' method.
    """
    phone_number = request.args.get('phoneNumber')
    
    # Check authentication
    if not session.get('authenticated'):
        return jsonify({'success': False, 'message': 'Not authenticated'}), 401
    
    # Get user's loan accounts
    user_id = session.get('user_id')
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'success': False, 'message': 'User not found'}), 404
    
    accounts = LoanAccount.query.filter_by(user_id=user_id).all()
    
    if not accounts:
        return jsonify({'success': False, 'message': 'No loan accounts found'}), 404
    
    # Convert to full dict (17 fields - BEFORE optimization)
    accounts_full = [acc.to_dict_full() for acc in accounts]
    
    # Apply TOKEN OPTIMIZATION (17 fields → 3 fields)
    optimized_result = TokenOptimizer.project_loan_accounts(accounts_full)
    
    # Calculate token estimates
    tokens_before = TokenOptimizer.get_token_estimate(accounts_full)
    tokens_after = TokenOptimizer.get_token_estimate(optimized_result['accounts'])
    
    return jsonify({
        'success': True,
        **optimized_result,
        'token_usage': {
            'before_optimization': tokens_before,
            'after_optimization': tokens_after,
            'tokens_saved': tokens_before - tokens_after
        }
    })

@loans_bp.route('/loan-details', methods=['GET'])
def get_loan_details():
    """Get detailed information for a specific loan account"""
    account_id = request.args.get('accountId')
    
    # Check authentication
    if not session.get('authenticated'):
        return jsonify({'success': False, 'message': 'Not authenticated'}), 401
    
    # Get loan account
    account = LoanAccount.query.filter_by(loan_account_id=account_id).first()
    
    if not account:
        return jsonify({'success': False, 'message': 'Account not found'}), 404
    
    # Verify account belongs to authenticated user
    if account.user_id != session.get('user_id'):
        return jsonify({'success': False, 'message': 'Unauthorized access'}), 403
    
    return jsonify({
        'success': True,
        'loanDetails': {
            'loanAccountId': account.loan_account_id,
            'loanType': account.loan_type,
            'tenure': account.tenure,
            'interestRate': account.interest_rate,
            'principalPending': account.principal_pending,
            'interestPending': account.interest_pending,
            'nominee': account.nominee,
            'emiAmount': account.emi_amount,
            'nextPaymentDate': account.next_payment_date.isoformat() if account.next_payment_date else None
        }
    })
