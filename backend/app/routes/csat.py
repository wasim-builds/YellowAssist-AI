from flask import Blueprint, request, jsonify, session
from app import db
from app.models.csat_feedback import CSATFeedback
from sqlalchemy.exc import SQLAlchemyError

csat_bp = Blueprint('csat', __name__, url_prefix='/api/csat')

@csat_bp.route('/rating', methods=['POST'])
def submit_rating():
    """Submit CSAT rating"""
    try:
        data = request.get_json()
        if not data:
             return jsonify({'success': False, 'message': 'No data provided'}), 400
             
        rating = data.get('rating')  # Good, Average, Bad
        
        phone_number = session.get('phone_number')
        if not phone_number:
            return jsonify({'success': False, 'message': 'No active session'}), 401
        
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
    except SQLAlchemyError as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Database error occurred'}), 500
    except Exception as e:
        return jsonify({'success': False, 'message': 'An unexpected error occurred'}), 500

@csat_bp.route('/feedback', methods=['POST'])
def submit_feedback():
    """Submit CSAT feedback text"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400
            
        feedback_text = data.get('feedback')
        
        if not feedback_text or not isinstance(feedback_text, str) or not feedback_text.strip():
             return jsonify({'success': False, 'message': 'Feedback text is required'}), 400
        
        if len(feedback_text) > 1000:
            return jsonify({'success': False, 'message': 'Feedback text too long (max 1000 chars)'}), 400
        
        csat_id = session.get('csat_id')
        if not csat_id:
            return jsonify({'success': False, 'message': 'No rating found. Please submit rating first.'}), 400
        
        # Update feedback
        feedback = CSATFeedback.query.get(csat_id)
        if not feedback:
            return jsonify({'success': False, 'message': 'Feedback not found'}), 404
        
        feedback.feedback_text = feedback_text.strip()
        db.session.commit()
        
        # Clear csat_id from session after successful submission
        session.pop('csat_id', None)
        
        return jsonify({
            'success': True,
            'message': 'Feedback submitted successfully'
        })
    except SQLAlchemyError as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Database error occurred'}), 500
    except Exception as e:
        return jsonify({'success': False, 'message': 'An unexpected error occurred'}), 500

@csat_bp.route('/analytics', methods=['GET'])
def get_analytics():
    """Get CSAT analytics (for admin/demo purposes)"""
    try:
        # Get rating distribution
        ratings = db.session.query(
            CSATFeedback.rating,
            db.func.count(CSATFeedback.id)
        ).group_by(CSATFeedback.rating).all()
        
        total = sum(count for _, count in ratings)
        distribution = {rating: count for rating, count in ratings}
        
        # Ensure all rating types are present in distribution
        for r in ['Good', 'Average', 'Bad']:
            if r not in distribution:
                distribution[r] = 0
        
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
    except Exception as e:
        return jsonify({'success': False, 'message': 'Error retrieving analytics'}), 500
