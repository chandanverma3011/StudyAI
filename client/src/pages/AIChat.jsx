import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, Eraser } from 'lucide-react';
import Button from '../components/common/Button';
import { sendMessage } from '../services/chatService';

import ReactMarkdown from 'react-markdown';

const AIChat = () => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Hello! I'm your StudyAI Assistant. How can I help you today? I can explain concepts, help with your schedule, or just give you some motivation!" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const chatHistory = messages.slice(1); // Exclude initial welcome message for history
            const response = await sendMessage(input, chatHistory);
            setMessages(prev => [...prev, { role: 'assistant', content: response.content }]);
        } catch (error) {
            console.error('Chat failed:', error);
            const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
            const originalError = error.response?.data?.originalError || '';

            let displayMsg = `I'm sorry, I encountered an error. ${originalError ? `Technical details: ${originalError}` : "Please make sure your Gemini API key is configured correctly."}`;

            if (errorMsg.toLowerCase().includes('network') || errorMsg.toLowerCase().includes('eai_again') || errorMsg.toLowerCase().includes('enotfound')) {
                displayMsg = "It looks like there's a network connectivity issue. Please check if your internet connection is active (and ensure you're not in Airplane Mode).";
            } else if (error.response?.status === 429) {
                displayMsg = "You've reached your AI study limit for now. Please wait a few minutes or try again tomorrow! (Google Gemini Quota Exceeded)";
            } else if (error.response?.status === 401 || error.response?.status === 403) {
                displayMsg = "The Gemini API key seems to be invalid or unauthorized. Please check your .env file.";
            }

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: displayMsg
            }]);
        } finally {
            setLoading(false);
        }
    };

    const clearChat = () => {
        setMessages([
            { role: 'assistant', content: "Chat cleared! How can I help you from here?" }
        ]);
    };

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-160px)] flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary-500/20">
                        <Bot size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">AI Assistant</h1>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                            <span className="text-sm font-medium text-blue-100">Online & Ready to Help</span>
                        </div>
                    </div>
                </div>
                <button
                    onClick={clearChat}
                    className="p-3 text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                    title="Clear Chat"
                >
                    <Eraser size={20} />
                </button>
            </div>

            {/* Chat Container */}
            <div className="flex-1 glass-panel rounded-[2.5rem] p-6 mb-6 overflow-hidden flex flex-col border border-slate-200 shadow-xl">
                <div className="flex-1 overflow-y-auto mb-6 space-y-4 pr-2 custom-scrollbar">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-60">
                            <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center mb-6 animate-pulse-slow">
                                <Bot size={48} className="text-teal-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">Cosmic AI Assistant</h2>
                            <p className="text-slate-500 max-w-md">Ask me to generate a study plan, explain a complex topic, or give you a motivation boost!</p>
                        </div>
                    ) : (
                        messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user'
                                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                                    : 'bg-white border border-slate-200 text-slate-700 shadow-sm'
                                    } shadow-lg`}>
                                    {msg.role === 'assistant' && (
                                        <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-2">
                                            <Bot size={16} className="text-teal-600" />
                                            <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">AI Guide</span>
                                        </div>
                                    )}
                                    <div className="prose prose-invert max-w-none text-sm leading-relaxed">
                                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-500 flex items-center gap-3 shadow-sm">
                                <Loader2 size={20} className="animate-spin text-teal-500" />
                                <span className="text-xs font-bold uppercase tracking-wider">Processing...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSend} className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your AI study companion..."
                        className="w-full pl-6 pr-24 py-5 bg-white rounded-2xl border border-slate-200 shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all text-slate-800 placeholder:text-slate-400"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="absolute right-3 top-3 p-2 bg-gradient-to-r from-neon-blue to-neon-purple text-white rounded-xl hover:shadow-lg hover:shadow-neon-purple/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                    >
                        <Send size={20} />
                    </button>
                </form>
            </div>

            <p className="text-center text-xs text-slate-400 mt-4 font-medium italic">
                Powered by Gemini Pro AI. I can get some things wrong, verify important info!
            </p>
        </div>
    );
};

export default AIChat;
