import React from 'react';
import ChatContainer from './components/Chat/ChatContainer';
import { useChat } from './hooks/useChat';
import { Toaster } from 'react-hot-toast';
import './index.css';

function App() {
    const { messages, isTyping, sendMessage } = useChat();

    return (
        <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-2xl z-10">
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

            {/* Chat Container */}
            <div className="flex-1 overflow-hidden relative">
                 <div className="h-full max-w-5xl mx-auto p-4 md:p-6">
                    <ChatContainer 
                        messages={messages} 
                        onSendMessage={sendMessage}
                        isTyping={isTyping} 
                    />
                 </div>
            </div>

            <Toaster position="top-right" />
        </div>
    )
}

export default App;
