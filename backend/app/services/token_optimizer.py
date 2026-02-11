class TokenOptimizer:
    """
    Implements the 'Middle-man Instruction' / 'Projection' method
    to reduce token consumption by filtering unnecessary fields.
    
    This is the CRITICAL requirement from the assignment:
    "You must define a 'Middle-man Instruction' or 'Projection' method 
    that ensures the LLM only receives needed data to save tokens and 
    prevent hallucinations."
    """
    
    @staticmethod
    def project_loan_accounts(accounts_full):
        """
        Reduces 17 fields to only 3 needed fields.
        
        Token Savings Calculation:
        - Before: 17 fields × N accounts × ~20 tokens/field = ~340N tokens
        - After: 3 fields × N accounts × ~20 tokens/field = ~60N tokens
        - Savings: ~82% reduction
        
        Args:
            accounts_full (list): List of loan account dicts with all fields
        
        Returns:
            dict: Projected accounts with optimization stats
        """
        if not accounts_full:
            return {
                'accounts': [],
                'optimization_stats': {
                    'original_fields': 0,
                    'projected_fields': 0,
                    'token_savings_percent': 0
                }
            }
        
        projected = []
        
        for account in accounts_full:
            # Extract ONLY the 3 fields needed for display
            projected.append({
                'loanAccountId': account['loanAccountId'],
                'loanType': account['loanType'],
                'tenure': account['tenure']
            })
        
        # Calculate optimization statistics
        original_field_count = len(accounts_full[0])
        projected_field_count = 3
        token_savings = round(
            ((original_field_count - projected_field_count) / original_field_count) * 100
        )
        
        return {
            'accounts': projected,
            'optimization_stats': {
                'original_fields': original_field_count,
                'projected_fields': projected_field_count,
                'token_savings_percent': token_savings,
                'fields_removed': original_field_count - projected_field_count
            }
        }
    
    @staticmethod
    def get_token_estimate(data):
        """
        Estimate token count for data (rough approximation).
        Rule of thumb: 1 token ≈ 4 characters
        """
        import json
        data_str = json.dumps(data)
        return len(data_str) // 4
