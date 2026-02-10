import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import type { JobFilters } from '../types';
import { api } from '../lib/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AIChatProps {
  currentFilters: JobFilters;
  onFilterUpdate: (filters: Partial<JobFilters>) => void;
}

export const AIChat: React.FC<AIChatProps> = ({ currentFilters, onFilterUpdate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // The Al must directly update UI filters, not just reply in chat [cite: 110, 196]
      const res = await api.post('/api/ai/chat', {
        message: input,
        history: messages,
        currentFilters
      });

      const aiMessage: ChatMessage = { role: 'assistant', content: res.data.reply };
      setMessages(prev => [...prev, aiMessage]);

      // If the LangGraph tool-calling logic identifies filter changes [cite: 130, 165]
      if (res.data.updatedFilters) {
        onFilterUpdate(res.data.updatedFilters);
      }
    } catch (error) {
      console.error("AI Chat Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)} 
          className="bg-blue-600 p-4 rounded-full text-white shadow-2xl hover:scale-110 transition active:scale-95"
          aria-label="Open AI Assistant"
        >
          <MessageCircle size={28} />
        </button>
      ) : (
        <div className="bg-white w-80 md:w-96 h-[500px] rounded-2xl shadow-2xl flex flex-col border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="p-4 bg-blue-600 text-white flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm">AI Job Assistant</h3>
              <p className="text-[10px] opacity-80">Powered by LangGraph</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-blue-700 p-1 rounded transition">
              <X size={20}/>
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
             {messages.length === 0 && (
               <p className="text-center text-gray-400 text-xs mt-10">
                 Try: "Show me remote React roles" [cite: 102]
               </p>
             )}
             {messages.map((m, i) => (
               <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${
                   m.role === 'user' 
                     ? 'bg-blue-600 text-white rounded-br-none' 
                     : 'bg-white text-gray-800 rounded-bl-none border border-gray-100'
                 }`}>
                   {m.content}
                 </div>
               </div>
             ))}
             {isLoading && (
               <div className="flex justify-start">
                 <div className="bg-gray-100 p-3 rounded-2xl rounded-bl-none animate-pulse text-xs text-gray-400">
                   Thinking...
                 </div>
               </div>
             )}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t flex gap-2">
            <input 
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              className="flex-1 bg-gray-100 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
              placeholder="Filter by Bangalore, full-time..." 
              disabled={isLoading}
            />
            <button 
              onClick={sendMessage} 
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white p-2 rounded-xl transition"
            >
              <Send size={18}/>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};