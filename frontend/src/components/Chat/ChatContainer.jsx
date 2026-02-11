import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import InputField from './InputField';

const ChatContainer = ({ messages, onSendMessage, isTyping }) => {
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    return (
        <div className="flex flex-col h-full bg-gray-50 rounded-lg shadow-lg overflow-hidden border border-gray-200">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-gray-500 mt-10">
                        <p className="text-lg font-semibold">Welcome to Yellow Bank Assistant!</p>
                        <p className="text-sm">How can I help you today?</p>
                    </div>
                )}

                {messages.map((msg, index) => (
                    <MessageBubble
                        key={index}
                        message={msg}
                    />
                ))}

                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-white border boundary-gray-200 text-gray-800 rounded-tr-xl rounded-br-xl rounded-bl-xl p-3 shadow-sm">
                            <div className="flex space-x-2 items-center h-6">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-gray-200">
                <InputField onSendMessage={onSendMessage} disabled={isTyping} />
            </div>
        </div>
    );
};

export default ChatContainer;
