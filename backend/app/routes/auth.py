from flask import Blueprint, request, jsonify, session
from datetime import datetime, timedelta
import random
from app import db
from app.models.user import User
from app.models.otp_session import OTPSession
from app.config import Config

auth_bp = Blueprint('auth', __name__, url_prefix='/api')

@auth_bp.route('/trigger-otp', methods=['POST'])
def trigger_otp():
    """Generate and store OTP for user authentication"""
    data = request.get_json()
    phone_number = data.get('phoneNumber')
    dob_str = data.get('dob')
    
    # Validate inputs
    if not phone_number or len(phone_number) != 10 or not phone_number.isdigit():
        return jsonify({'success': False, 'message': 'Invalid phone number'}), 400
    
    try:
        # Parse DOB
        dob = datetime.strptime(dob_str, '%d/%m/%Y').date()
    except:
        return jsonify({'success': False, 'message': 'Invalid date format. Use DD/MM/YYYY'}), 400
    
    # Find or create user
    user = User.query.filter_by(phone_number=phone_number).first()
    if not user:
        user = User(phone_number=phone_number, dob=dob)
        db.session.add(user)
        db.session.commit()
    
    # Generate random OTP from predetermined values
    otp_code = str(random.choice(Config.OTP_VALUES))
    
    # Create OTP session
    expires_at = datetime.utcnow() + timedelta(seconds=Config.OTP_EXPIRY_SECONDS)
    otp_session = OTPSession(
        user_id=user.id,
        otp_code=otp_code,
        expires_at=expires_at
    )
    db.session.add(otp_session)
    db.session.commit()
    
    # Store session ID for verification
    session['otp_session_id'] = otp_session.id
    session['user_id'] = user.id
    session['phone_number'] = phone_number
    
    return jsonify({
        'success': True,
        'otp': otp_code,  # In production, don't return OTP (send via SMS)
        'message': 'OTP generated successfully',
        'expiresIn': Config.OTP_EXPIRY_SECONDS
    })

@auth_bp.route('/verify-otp', methods=['POST'])
def verify_otp():
    """Verify user-provided OTP"""
    data = request.get_json()
    user_otp = str(data.get('otp'))
    
    otp_session_id = session.get('otp_session_id')
    if not otp_session_id:
        return jsonify({'success': False, 'message': 'No OTP session found'}), 400
    
    otp_session = OTPSession.query.get(otp_session_id)
    if not otp_session:
        return jsonify({'success': False, 'message': 'Invalid OTP session'}), 400
    
    # Check if expired
    if otp_session.is_expired():
        return jsonify({'success': False, 'message': 'OTP expired. Please request a new one.'}), 400
    
    # Check if max attempts reached
    if not otp_session.can_retry():
        return jsonify({'success': False, 'message': 'Maximum attempts reached. Please restart authentication.'}), 400
    
    # Verify OTP
    if user_otp == otp_session.otp_code:
        otp_session.is_verified = True
        db.session.commit()
        session['authenticated'] = True
        return jsonify({'success': True, 'message': 'OTP verified successfully'})
    else:
        otp_session.attempts += 1
        db.session.commit()
        remaining = Config.OTP_MAX_ATTEMPTS - otp_session.attempts
        return jsonify({
            'success': False,
            'message': f'Incorrect OTP. {remaining} attempts remaining.',
            'attemptsRemaining': remaining
        }), 400

@auth_bp.route('/reset-auth', methods=['POST'])
def reset_auth():
    """Reset authentication (for phone number change scenario)"""
    # Clear session data
    session.pop('otp_session_id', None)
    session.pop('user_id', None)
    session.pop('phone_number', None)
    session.pop('authenticated', None)
    
    return jsonify({'success': True, 'message': 'Authentication reset successfully'})
