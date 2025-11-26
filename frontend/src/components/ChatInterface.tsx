import React, { useState, useRef, useEffect } from 'react';
import MessageList from './MessageList';
import InputBox from './InputBox';
import { Message } from '../types';
import api from '../services/api';

const quickPrompts = [
  'What is the tuition fee structure for CSE?',
  'How do I apply for a waiver at BUBT?',
  'What documents are needed for undergraduate admission?',
];

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: trimmed,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.askQuestion(trimmed);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.answer,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get response';
      setError(errorMessage);

      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `Error: ${errorMessage}`,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    if (!isLoading) {
      handleSend(prompt);
    }
  };

  return (
    <div className="flex flex-col min-h-[70vh] bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
      <div className="border-b border-slate-100 px-6 py-5 flex items-center justify-between bg-gradient-to-r from-white to-slate-50">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Live Chat</p>
          <h3 className="text-xl font-semibold text-slate-900">BUBT Knowledge Desk</h3>
        </div>
        <span className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Online
        </span>
      </div>

      {messages.length === 0 && (
        <div className="px-6 pt-6 space-y-3">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Try asking</p>
          <div className="flex flex-wrap gap-3">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSuggestionClick(prompt)}
                className="px-4 py-2 text-sm rounded-2xl border border-slate-200 text-slate-600 hover:border-slate-900 hover:text-slate-900 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        <MessageList messages={messages} />
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <div className="flex space-x-1">
              <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
              <span
                className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                style={{ animationDelay: '0.15s' }}
              />
              <span
                className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                style={{ animationDelay: '0.3s' }}
              />
            </div>
            Drafting answer...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className="px-6 py-3 bg-red-50 text-red-600 text-sm border-t border-red-100">
          {error}
        </div>
      )}

      <InputBox onSend={handleSend} disabled={isLoading} />
    </div>
  );
};

export default ChatInterface;

