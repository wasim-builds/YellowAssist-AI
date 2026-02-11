from flask import Blueprint, request, jsonify, session
from app.services.chat_service import ChatService

chat_bp = Blueprint('chat', __name__, url_prefix='/api')

# Store chat services per session (in production, use Redis or similar)
chat_services = {}

@chat_bp.route('/chat', methods=['POST'])
def chat():
    """Main chat endpoint"""
    data = request.get_json()
    message = data.get('message')
    
    # Get or create chat service for this session
    session_id = session.get('session_id', 'default')
    if session_id not in chat_services:
        chat_services[session_id] = ChatService()
    
    chat_service = chat_services[session_id]
    
    # Get current context from session
    context = {
        'state': session.get('chat_state', 'initial'),
        'phone_number': session.get('phone_number'),
        'authenticated': session.get('authenticated', False),
        'user_id': session.get('user_id'),
        'intent': session.get('intent')
    }
    
    # Process message
    response = chat_service.process_message(message, context)
    
    # Update session with new context
    if response.get('context'):
        session['chat_state'] = response['context'].get('state')
        if response['context'].get('phone_number'):
            session['phone_number'] = response['context']['phone_number']
        if response['context'].get('intent'):
            session['intent'] = response['context']['intent']
    
    return jsonify(response)

@chat_bp.route('/chat/reset', methods=['POST'])
def reset_chat():
    """Reset chat conversation"""
    session_id = session.get('session_id', 'default')
    if session_id in chat_services:
        del chat_services[session_id]
    
    # Clear chat-related session data
    session.pop('chat_state', None)
    session.pop('intent', None)
    
    return jsonify({'success': True, 'message': 'Chat reset successfully'})
