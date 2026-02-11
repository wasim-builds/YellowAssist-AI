from flask import Blueprint, request, jsonify, session
from app import db
from app.models.csat_feedback import CSATFeedback

csat_bp = Blueprint('csat', __name__, url_prefix='/api/csat')

@csat_bp.route('/rating', methods=['POST'])
def submit_rating():
    """Submit CSAT rating"""
    data = request.get_json()
    rating = data.get('rating')  # Good, Average, Bad
    
    phone_number = session.get('phone_number')
    if not phone_number:
        return jsonify({'success': False, 'message': 'No active session'}), 400
    
    if rating not in ['Good', 'Average', 'Bad']:
        return jsonify({'success': False, 'message': 'Invalid rating'}), 400
    
    # Store rating
    feedback = CSATFeedback(
        phone_number=phone_number,
        rating=rating
    )
    db.session.add(feedback)
    db.session.commit()
    
    session['csat_id'] = feedback.id
    
    return jsonify({
        'success': True,
        'message': 'Rating submitted successfully',
        'feedbackId': feedback.id
    })

@csat_bp.route('/feedback', methods=['POST'])
def submit_feedback():
    """Submit CSAT feedback text"""
    data = request.get_json()
    feedback_text = data.get('feedback')
    
    csat_id = session.get('csat_id')
    if not csat_id:
        return jsonify({'success': False, 'message': 'No rating found. Please submit rating first.'}), 400
    
    # Update feedback
    feedback = CSATFeedback.query.get(csat_id)
    if not feedback:
        return jsonify({'success': False, 'message': 'Feedback not found'}), 404
    
    feedback.feedback_text = feedback_text
    db.session.commit()
    
    return jsonify({
        'success': True,
        'message': 'Feedback submitted successfully'
    })

@csat_bp.route('/analytics', methods=['GET'])
def get_analytics():
    """Get CSAT analytics (for admin/demo purposes)"""
    # Get rating distribution
    ratings = db.session.query(
        CSATFeedback.rating,
        db.func.count(CSATFeedback.id)
    ).group_by(CSATFeedback.rating).all()
    
    total = sum(count for _, count in ratings)
    distribution = {rating: count for rating, count in ratings}
    
    return jsonify({
        'success': True,
        'analytics': {
            'total_responses': total,
            'distribution': distribution,
            'percentages': {
                rating: round((count / total) * 100, 2) if total > 0 else 0
                for rating, count in distribution.items()
            }
        }
    })
