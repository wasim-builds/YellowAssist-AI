import React from 'react';
import ReactMarkdown from 'react-markdown';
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
                    <div className={`markdown-content ${isUser ? 'text-gray-900' : 'text-gray-800'}`}>
                        <ReactMarkdown 
                            components={{
                                p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                                ul: ({node, ...props}) => <ul className="list-disc ml-4 mb-2" {...props} />,
                                ol: ({node, ...props}) => <ol className="list-decimal ml-4 mb-2" {...props} />,
                                li: ({node, ...props}) => <li className="mb-1" {...props} />,
                                a: ({node, ...props}) => <a className="underline text-blue-600 hover:text-blue-800" {...props} />,
                                code: ({node, ...props}) => <code className="bg-gray-100 px-1 rounded text-sm font-mono" {...props} />
                            }}
                        >
                            {content}
                        </ReactMarkdown>
                    </div>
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
