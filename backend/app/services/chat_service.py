import openai
from app.config import Config
from app.prompts.system_prompt import SYSTEM_PROMPT, INTENT_PATTERNS

# Configure OpenAI
if Config.OPENAI_API_KEY:
    openai.api_key = Config.OPENAI_API_KEY

class ChatService:
    """Handles conversational AI logic using LLM"""
    
    def __init__(self):
        self.conversation_history = []
    
    def detect_intent(self, message):
        """Simple intent detection based on keywords"""
        message_lower = message.lower()
        
        for intent, patterns in INTENT_PATTERNS.items():
            if any(pattern in message_lower for pattern in patterns):
                return intent
        
        return 'unknown'
    
    def process_message(self, user_message, context):
        """
        Process user message and generate response.
        
        Args:
            user_message (str): User's input
            context (dict): Conversation context (state, variables, etc.)
        
        Returns:
            dict: Response with message, action, and updated context
        """
        # Detect intent
        intent = self.detect_intent(user_message)
        
        # Get current state
        state = context.get('state', 'initial')
        
        # State machine logic
        if state == 'initial':
            if intent == 'view_loan_details':
                return {
                    'message': "I'd be happy to help you view your loan details! To get started, I'll need to verify your identity. Please provide your registered 10-digit phone number.",
                    'action': {'type': 'collect_phone'},
                    'context': {**context, 'state': 'collecting_phone', 'intent': 'view_loan_details'}
                }
            else:
                return {
                    'message': "Hello! I'm your Yellow Bank Assistant. I can help you view your loan details. Would you like to check your loan information?",
                    'action': {'type': 'continue'},
                    'context': context
                }
        
        elif state == 'collecting_phone':
            # Validate phone number
            if len(user_message) == 10 and user_message.isdigit():
                return {
                    'message': "Thank you. Now, please provide your date of birth in DD/MM/YYYY format.",
                    'action': {'type': 'collect_dob', 'phone_number': user_message},
                    'context': {**context, 'state': 'collecting_dob', 'phone_number': user_message}
                }
            else:
                return {
                    'message': "Please provide a valid 10-digit phone number without any spaces or special characters.",
                    'action': {'type': 'collect_phone'},
                    'context': context
                }
        
        elif state == 'collecting_dob':
            # Check for phone number change request
            if intent == 'phone_number_change':
                return {
                    'message': "No problem! Let's start fresh. Please provide your current registered phone number.",
                    'action': {'type': 'reset_auth'},
                    'context': {'state': 'collecting_phone', 'intent': 'view_loan_details'}
                }
            
            return {
                'message': f"I've received your date of birth. I'll now send an OTP to your registered mobile number. Please wait...",
                'action': {'type': 'trigger_otp', 'dob': user_message},
                'context': {**context, 'state': 'waiting_otp', 'dob': user_message}
            }
        
        elif state == 'waiting_otp':
            return {
                'message': user_message,
                'action': {'type': 'verify_otp', 'otp': user_message},
                'context': {**context, 'state': 'verifying_otp'}
            }
        
        elif state == 'authenticated':
            if intent == 'view_loan_details':
                return {
                    'message': "Let me fetch your loan accounts...",
                    'action': {'type': 'show_loan_accounts'},
                    'context': context
                }
            else:
                return {
                    'message': "You're authenticated! What would you like to do?",
                    'action': {'type': 'continue'},
                    'context': context
                }
        
        elif state == 'viewing_accounts':
            # User selected an account
            return {
                'message': f"Fetching details for account {user_message}...",
                'action': {'type': 'show_loan_details', 'account_id': user_message},
                'context': {**context, 'state': 'viewing_details', 'selected_account': user_message}
            }
        
        else:
            return {
                'message': "I'm here to help! You can ask me about your loan details.",
                'action': {'type': 'continue'},
                'context': context
            }
    
    def process_with_llm(self, user_message, context):
        """
        Process message using LLM (OpenAI/Anthropic).
        This is an alternative to the state machine approach above.
        """
        if not Config.OPENAI_API_KEY:
            return self.process_message(user_message, context)
        
        try:
            # Build messages for LLM
            messages = [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "system", "content": f"Current context: {context}"},
                *self.conversation_history,
                {"role": "user", "content": user_message}
            ]
            
            # Call OpenAI
            response = openai.ChatCompletion.create(
                model=Config.LLM_MODEL,
                messages=messages,
                temperature=0.7,
                max_tokens=300
            )
            
            assistant_message = response.choices[0].message.content
            
            # Update conversation history
            self.conversation_history.append({"role": "user", "content": user_message})
            self.conversation_history.append({"role": "assistant", "content": assistant_message})
            
            # Parse action from response
            action = self._parse_action_from_llm(assistant_message, context)
            
            return {
                'message': assistant_message,
                'action': action,
                'context': context
            }
        except Exception as e:
            print(f"LLM Error: {e}")
            # Fallback to state machine
            return self.process_message(user_message, context)
    
    def _parse_action_from_llm(self, message, context):
        """Extract action from LLM response"""
        message_lower = message.lower()
        
        if 'phone number' in message_lower and not context.get('phone_number'):
            return {'type': 'collect_phone'}
        elif 'date of birth' in message_lower and not context.get('dob'):
            return {'type': 'collect_dob'}
        elif 'otp' in message_lower and not context.get('otp_verified'):
            return {'type': 'verify_otp'}
        
        return {'type': 'continue'}
