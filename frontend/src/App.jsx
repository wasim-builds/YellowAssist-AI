import { useState, useRef, useEffect } from 'react'
import React from 'react'
import './index.css'
import { LoanAccountsCarousel, LoanDetailsCard, CSATSurvey } from './components/Cards/RichMediaCards'

function App() {
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: "👋 Welcome to Yellow Bank! I'm your personal banking assistant.\n\nI can help you:\n• View your loan accounts\n• Check loan details\n• Access account information\n\nJust say 'I want to check my loan details' to get started!",
            sender: 'bot',
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const addMessage = (text, sender, data = null) => {
        const newMessage = {
            id: Date.now(),
            text,
            sender,
            timestamp: new Date(),
            data
        };
        setMessages(prev => [...prev, newMessage]);
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage = {
            id: Date.now(),
            text: input,
            sender: 'user',
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setIsTyping(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ message: currentInput })
            });

            const data = await response.json();

            setTimeout(() => {
                setIsTyping(false);

                // Check if response contains loan accounts
                if (data.loanAccounts) {
                    addMessage(data.message, 'bot', { type: 'loanAccounts', accounts: data.loanAccounts });
                }
                // Check if response contains loan details
                else if (data.loanDetails) {
                    addMessage(data.message, 'bot', { type: 'loanDetails', details: data.loanDetails });
                }
                // Check if CSAT should be shown
                else if (data.showCSAT) {
                    addMessage(data.message, 'bot', { type: 'csat' });
                }
                // Regular text message
                else {
                    addMessage(data.message, 'bot');
                }
            }, 800);
        } catch (error) {
            setTimeout(() => {
                setIsTyping(false);
                addMessage("⚠️ I'm experiencing technical difficulties. Please make sure the backend is running on port 5000.", 'bot');
            }, 500);
        }
    };

    const handleSelectLoanAccount = async (accountId) => {
        addMessage(`Show details for ${accountId}`, 'user');
        setIsTyping(true);

        try {
            const response = await fetch(`/api/loan-details?accountId=${accountId}`, {
                method: 'GET',
                credentials: 'include'
            });

            const data = await response.json();

            setTimeout(() => {
                setIsTyping(false);
                if (data.success) {
                    addMessage(
                        `Here are the complete details for your ${data.loanDetails.loanType}:`,
                        'bot',
                        { type: 'loanDetails', details: data.loanDetails }
                    );
                } else {
                    addMessage(data.message || 'Failed to fetch loan details', 'bot');
                }
            }, 800);
        } catch (error) {
            setTimeout(() => {
                setIsTyping(false);
                addMessage('Failed to fetch loan details. Please try again.', 'bot');
            }, 500);
        }
    };

    const handleRateChat = () => {
        addMessage('I want to rate the chat', 'user');
        setTimeout(() => {
            addMessage(
                'Thank you for choosing to rate our service! Please select your experience:',
                'bot',
                { type: 'csat' }
            );
        }, 500);
    };

    const handleSubmitRating = async (rating) => {
        try {
            await fetch('/api/csat/rating', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ rating })
            });
        } catch (error) {
            console.error('Failed to submit rating:', error);
        }
    };

    const handleSubmitFeedback = async (feedback) => {
        try {
            await fetch('/api/csat/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ feedback })
            });
        } catch (error) {
            console.error('Failed to submit feedback:', error);
        }
    };

    const quickReplies = [
        "I want to check my loan details",
        "Show my loan accounts",
        "Help"
    ];

    const handleQuickReply = (reply) => {
        setInput(reply);
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const renderMessageContent = (msg) => {
        // Render rich media cards
        if (msg.data) {
            if (msg.data.type === 'loanAccounts') {
                return (
                    <div>
                        <p className="text-sm leading-relaxed whitespace-pre-line mb-4">{msg.text}</p>
                        <LoanAccountsCarousel
                            accounts={msg.data.accounts}
                            onSelect={handleSelectLoanAccount}
                        />
                    </div>
                );
            }

            if (msg.data.type === 'loanDetails') {
                return (
                    <div>
                        <p className="text-sm leading-relaxed whitespace-pre-line mb-4">{msg.text}</p>
                        <LoanDetailsCard
                            details={msg.data.details}
                            onRateChat={handleRateChat}
                        />
                    </div>
                );
            }

            if (msg.data.type === 'csat') {
                return (
                    <div>
                        <p className="text-sm leading-relaxed whitespace-pre-line mb-4">{msg.text}</p>
                        <CSATSurvey
                            onSubmitRating={handleSubmitRating}
                            onSubmitFeedback={handleSubmitFeedback}
                        />
                    </div>
                );
            }
        }

        // Regular text message
        return <p className="text-sm leading-relaxed whitespace-pre-line">{msg.text}</p>;
    };

    return (
        <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-2xl">
                <div className="max-w-5xl mx-auto px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                                <span className="text-2xl">🏦</span>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight">Yellow Bank Assistant</h1>
                                <p className="text-sm text-blue-100 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                    Online • Ready to help
                                </p>
                            </div>
                        </div>
                        <div className="hidden md:flex items-center space-x-2 text-sm bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                            <span>🔒</span>
                            <span>Secure Connection</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto px-4 py-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    {messages.map((msg, index) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className={`flex items-end gap-2 ${msg.sender === 'user' ? 'max-w-[80%] flex-row-reverse' : 'max-w-full flex-row'}`}>
                                {/* Avatar */}
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.sender === 'user'
                                        ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
                                        : 'bg-gradient-to-br from-purple-500 to-pink-600'
                                    }`}>
                                    <span className="text-white text-sm">
                                        {msg.sender === 'user' ? '👤' : '🤖'}
                                    </span>
                                </div>

                                {/* Message Bubble */}
                                <div className="flex flex-col">
                                    <div
                                        className={`px-5 py-3 rounded-2xl shadow-lg transition-all hover:shadow-xl ${msg.sender === 'user'
                                                ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm'
                                                : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100'
                                            }`}
                                    >
                                        {renderMessageContent(msg)}
                                    </div>
                                    <span className={`text-xs text-gray-400 mt-1 px-2 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                                        {formatTime(msg.timestamp)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                        <div className="flex justify-start animate-fadeIn">
                            <div className="flex items-end gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                                    <span className="text-white text-sm">🤖</span>
                                </div>
                                <div className="bg-white px-5 py-3 rounded-2xl rounded-bl-sm shadow-lg border border-gray-100">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Quick Replies */}
            {messages.length <= 2 && !isTyping && (
                <div className="px-4 pb-2">
                    <div className="max-w-4xl mx-auto">
                        <p className="text-xs text-gray-500 mb-2 px-2">Quick replies:</p>
                        <div className="flex flex-wrap gap-2">
                            {quickReplies.map((reply, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleQuickReply(reply)}
                                    className="px-4 py-2 bg-white text-gray-700 text-sm rounded-full border border-gray-200 hover:border-blue-500 hover:text-blue-600 hover:shadow-md transition-all"
                                >
                                    {reply}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Input Area */}
            <div className="bg-white/80 backdrop-blur-sm border-t border-gray-200 shadow-lg">
                <div className="max-w-4xl mx-auto px-4 py-4">
                    <div className="flex gap-3 items-center">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                                placeholder="Type your message..."
                                className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all text-sm"
                                disabled={isTyping}
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                                <span className="text-xs">Press Enter ↵</span>
                            </div>
                        </div>
                        <button
                            onClick={handleSend}
                            disabled={isTyping || !input.trim()}
                            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all font-medium shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 flex items-center gap-2"
                        >
                            <span>Send</span>
                            <span>📤</span>
                        </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2 text-center">
                        🔒 Your conversation is secure and encrypted
                    </p>
                </div>
            </div>
        </div>
    )
}

export default App
