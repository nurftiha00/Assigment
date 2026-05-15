import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { startAIChat, sendMessageToAI } from '../services/gemini';
import { ChatMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User as UserIcon, Sparkles, Brain, Info, Heart, ShieldCheck } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const AIChat: React.FC = () => {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      content: `Hello ${profile?.displayName || 'there'}! I'm your MindEase AI companion. How are you feeling today? Remember, I'm here for support, but I'm not a replacement for a professional counselor.`,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatInstance = useRef<any>(null);

  useEffect(() => {
    chatInstance.current = startAIChat(messages);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const responseContent = await sendMessageToAI(chatInstance.current, input);
    
    const aiMessage: ChatMessage = {
      role: 'model',
      content: responseContent,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, aiMessage]);
    setIsTyping(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 h-[calc(100vh-120px)] flex flex-col pt-12 pb-10">
      <div className="flex-none mb-10 px-4 flex items-center justify-between">
        <div>
          <h1 className="serif text-5xl mb-2 italic text-brand-text">AI Companion</h1>
          <p className="text-brand-text-soft font-light text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-primary" /> Personalized Emotional Support 24/7
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 bg-white px-5 py-2.5 rounded-full border border-brand-border shadow-sm">
          <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-text-soft">System Active</span>
        </div>
      </div>

      <div className="flex-grow flex flex-col bg-white rounded-[3rem] shadow-sm border border-brand-border overflow-hidden relative">
        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-grow overflow-y-auto p-12 space-y-10 scroll-smooth bg-brand-bg/20"
        >
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-5 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`flex-none w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${m.role === 'user' ? 'bg-brand-primary text-white' : 'bg-brand-peach text-brand-brown'}`}>
                  {m.role === 'user' ? <UserIcon className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                </div>
                <div className={`p-7 rounded-[2rem] shadow-sm leading-relaxed ${
                  m.role === 'user' 
                    ? 'bg-brand-primary text-white rounded-tr-none' 
                    : 'bg-white text-brand-text rounded-tl-none border border-brand-border'
                }`}>
                  <div className={`markdown-body ${m.role === 'user' ? 'prose-invert' : ''}`}>
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-5 max-w-[85%] flex-row">
                <div className="flex-none w-10 h-10 rounded-2xl flex items-center justify-center bg-brand-peach text-brand-brown shadow-md">
                   <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div className="p-7 rounded-[2rem] bg-white text-brand-text-soft rounded-tl-none border border-brand-border flex gap-1.5 items-center shadow-sm">
                  <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="flex-none p-10 bg-white border-t border-brand-border">
          <div className="relative group max-w-3xl mx-auto">
            <input
              type="text"
              placeholder="Tell me how you're feeling today..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="w-full bg-brand-bg px-10 py-6 rounded-2xl border border-transparent outline-none focus:border-brand-primary transition-all shadow-sm font-light text-brand-text text-lg"
            />
            <button
              onClick={handleSend}
              disabled={isTyping || !input.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-brand-primary text-white px-8 py-3.5 rounded-xl hover:bg-brand-primary-dark transition-all shadow-xl shadow-brand-primary/20 disabled:scale-95 disabled:opacity-50 font-bold text-xs uppercase tracking-widest"
            >
              {isTyping ? 'Thinking...' : 'Send Message'}
            </button>
          </div>
          <div className="flex justify-center gap-10 mt-8">
            <button 
              onClick={() => setInput("Could you guide me through a 5-minute breathing exercise?")}
              className="text-[10px] font-bold text-brand-text-soft uppercase tracking-[0.2em] hover:text-brand-primary transition-colors flex items-center gap-2 group"
            >
              <Heart className="w-3 h-3 group-hover:scale-110 transition-transform" /> Breathing
            </button>
            <button 
              onClick={() => setInput("What are some ways to manage exam stress?")}
              className="text-[10px] font-bold text-brand-text-soft uppercase tracking-[0.2em] hover:text-brand-primary transition-colors flex items-center gap-2 group"
            >
              <Brain className="w-3 h-3 group-hover:scale-110 transition-transform" /> Managing Stress
            </button>
          </div>
        </div>
      </div>
      <p className="mt-8 text-center text-[10px] font-bold uppercase tracking-widest text-brand-text-soft opacity-50 flex items-center justify-center gap-3 italic">
         <ShieldCheck className="w-4 h-4" /> Professional & Encrypted Session
      </p>
    </div>
  );
};

export default AIChat;
