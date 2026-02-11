import React from 'react';
import RichMediaCards from '../Cards/RichMediaCards';

const MessageBubble = ({ message }) => {
    const { type, content, sender, timestamp } = message;
    const isUser = sender === 'user';

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
            <div
                className={`max-w-[80%] ${isUser
                        ? 'bg-yellow-400 text-gray-900 rounded-tl-xl rounded-tr-xl rounded-bl-xl'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-tr-xl rounded-br-xl rounded-bl-xl'
                    } p-4 shadow-sm`}
            >
                {type === 'text' && (
                    <p className="whitespace-pre-wrap">{content}</p>
                )}

                {type === 'rich-media' && (
                    <div className="mt-2">
                        <RichMediaCards data={content} />
                    </div>
                )}

                <div className={`text-xs mt-1 ${isUser ? 'text-yellow-800' : 'text-gray-400'} text-right`}>
                    {timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
