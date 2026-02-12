import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

export const useChat = () => {
    const [messages, setMessages] = useState([
        {
            id: 1,
            content: "👋 Welcome to Yellow Bank! I'm your personal banking assistant.\n\nI can help you:\n• View your loan accounts\n• Check loan details\n• Access account information\n\nJust say 'I want to check my loan details' to get started!",
            sender: 'bot',
            type: 'text',
            timestamp: new Date()
        }
    ]);
    const [isTyping, setIsTyping] = useState(false);

    const addMessage = useCallback((content, sender, type = 'text') => {
        setMessages(prev => [...prev, {
            id: Date.now() + Math.random(),
            content,
            sender,
            type,
            timestamp: new Date()
        }]);
    }, []);

    const submitRating = async (rating) => {
        try {
            await fetch('/api/csat/rating', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating })
            });
        } catch (error) {
            console.error('Failed to submit rating:', error);
            toast.error("Failed to submit rating");
        }
    };

    const submitFeedback = async (feedback) => {
        try {
            await fetch('/api/csat/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ feedback })
            });
            toast.success("Thank you for your feedback!");
        } catch (error) {
            console.error('Failed to submit feedback:', error);
            toast.error("Failed to submit feedback");
        }
    };

    const handleRateChat = () => {
        addMessage('I want to rate the chat', 'user', 'text');
        setTimeout(() => {
            addMessage({
                type: 'csat_survey',
                content: {},
                actions: {
                    onSubmitRating: submitRating,
                    onSubmitFeedback: submitFeedback
                }
            }, 'bot', 'rich-media');
        }, 500);
    };

    // Use function declarations to allow hoisting and mutual recursion
    function processResponse(data) {
        // If there's a text message, add it first
        if (data.message) {
            addMessage(data.message, 'bot', 'text');
        }

        // Then add any rich media cards
        if (data.loanAccounts) {
            addMessage({ 
                type: 'loan_accounts', 
                content: data.loanAccounts,
                actions: { onSelect: (id) => selectLoanAccount(id) }
            }, 'bot', 'rich-media');
        } else if (data.loanDetails) {
            addMessage({ 
                type: 'loan_details', 
                content: data.loanDetails,
                actions: { onRateChat: handleRateChat }
            }, 'bot', 'rich-media');
        } else if (data.showCSAT) {
            addMessage({ 
                type: 'csat_survey',
                content: {},
                actions: {
                    onSubmitRating: submitRating,
                    onSubmitFeedback: submitFeedback
                }
            }, 'bot', 'rich-media');
        }
    }

    const sendMessage = async (text) => {
        if (!text.trim()) return;

        addMessage(text, 'user', 'text');
        setIsTyping(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });

            if (!response.ok) throw new Error('Network response was not ok');
            
            const data = await response.json();
            
            // Artificial delay to prevent UI flickering if response is too fast
            setTimeout(() => {
                setIsTyping(false);
                processResponse(data);
            }, 600);

        } catch (error) {
            setIsTyping(false);
            console.error(error);
            toast.error("Failed to connect to the server.");
            addMessage("⚠️ I'm experiencing technical difficulties. Please try again later.", 'bot', 'text');
        }
    };

    async function selectLoanAccount(accountId) {
        addMessage(`Show details for ${accountId}`, 'user', 'text');
        setIsTyping(true);

        try {
            const response = await fetch(`/api/loan-details?accountId=${accountId}`);
            
            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json();
            
            setTimeout(() => {
                setIsTyping(false);
                processResponse(data);
            }, 600);

        } catch (error) {
            setIsTyping(false);
            console.error(error);
            toast.error("Failed to fetch loan details.");
            addMessage("⚠️ Could not fetch details for this account.", 'bot', 'text');
        }
    }

    return {
        messages,
        isTyping,
        sendMessage,
        selectLoanAccount
    };
};
