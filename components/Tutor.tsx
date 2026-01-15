
import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, FileUp, User, BrainCircuit, BookOpen, X, Info } from 'lucide-react';
import { getTutorResponse } from '../services/geminiService';
import { Message, Material } from '../types';

interface TutorProps {
  onNavigateToMaterials: () => void;
  activeMaterials: Material[];
  onRecordHistory: (query: string) => void;
}

const Tutor: React.FC<TutorProps> = ({ onNavigateToMaterials, activeMaterials, onRecordHistory }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      content: "Hello! I'm your EduGuide AI. I'm ready to analyze your study materials. You can ask me questions about your course content, or just chat about your goals!",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: input,
      timestamp: new Date(),
      referencedMaterials: activeMaterials.length > 0 ? activeMaterials.map(m => m.name) : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    onRecordHistory(input); // Log to unified history
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        parts: [{ text: m.content }]
      }));

      // Build context string from all active materials
      const contextString = activeMaterials.map(m => 
        `[Source: ${m.name} (${m.category})]\nContent Summary: ${m.content || 'Comprehensive course data included.'}`
      ).join('\n\n---\n\n');

      const aiResponse = await getTutorResponse(input, history, activeMaterials.length > 0 ? contextString : undefined);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        content: aiResponse,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        content: "I'm having a bit of trouble connecting to my knowledge base. Please check your network and try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] animate-in fade-in duration-700">
      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}
          >
            <div className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`
                w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm
                ${msg.sender === 'user' ? 'bg-[var(--accent-primary)] text-white' : 'bg-white border border-[var(--border)] text-[var(--accent-primary)]'}
              `}>
                {msg.sender === 'user' ? <User size={20} /> : <BrainCircuit size={20} />}
              </div>
              <div className="space-y-1">
                <div className={`
                  p-4 rounded-3xl shadow-sm text-sm leading-relaxed whitespace-pre-wrap
                  ${msg.sender === 'user' ? 'bg-[var(--accent-primary)] text-white' : 'bg-white border border-[var(--border)]'}
                `}>
                  {msg.content}
                </div>
                {msg.referencedMaterials && (
                  <div className="flex flex-wrap gap-1 justify-end pt-1">
                    {msg.referencedMaterials.map((mat, i) => (
                      <span key={i} className="text-[9px] bg-indigo-50 text-[var(--accent-primary)] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border border-indigo-100">
                        <BookOpen size={8} /> {mat}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-10 h-10 rounded-2xl bg-white border border-[var(--border)] flex items-center justify-center">
                <BrainCircuit size={20} className="text-[var(--text-dim)]" />
              </div>
              <div className="p-4 bg-white border border-[var(--border)] rounded-3xl flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 bg-transparent mt-auto">
        <div className="max-w-4xl mx-auto space-y-3">
          {/* Active Context Indicators */}
          <div className="flex flex-wrap gap-2 items-center">
            {activeMaterials.length > 0 ? (
              <>
                <span className="text-[10px] font-bold text-[var(--text-dim)] uppercase tracking-wider">AI Knowledge Base:</span>
                {activeMaterials.map(m => (
                  <div key={m.id} className="bg-emerald-50 text-emerald-700 text-[10px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 border border-emerald-200 font-bold shadow-sm animate-in zoom-in-95">
                    <BookOpen size={10} /> {m.name}
                  </div>
                ))}
                <button 
                  onClick={onNavigateToMaterials}
                  className="text-[10px] font-bold text-[var(--accent-primary)] hover:underline ml-1"
                >
                  Manage
                </button>
              </>
            ) : (
              <div className="bg-amber-50 text-amber-700 text-[10px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 border border-amber-200 font-bold">
                <span className="flex items-center gap-1"><Info size={10} /> No materials active. I'm using general knowledge.</span>
                <button onClick={onNavigateToMaterials} className="underline ml-1">Add Books</button>
              </div>
            )}
          </div>
          
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-2 shadow-xl focus-within:ring-2 focus-within:ring-[var(--accent-primary)]/20 transition-all flex items-center gap-2">
            <button 
              onClick={onNavigateToMaterials}
              title="Add Materials"
              className="p-3 text-[var(--text-dim)] hover:bg-gray-50 rounded-2xl transition-all"
            >
              <FileUp size={22} />
            </button>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={activeMaterials.length > 0 ? "Ask about your active materials..." : "Ask me anything..."}
              className="flex-1 bg-transparent border-none outline-none text-sm p-3 placeholder:text-[var(--text-dim)]"
            />
            <button className="p-3 text-[var(--text-dim)] hover:bg-gray-50 rounded-2xl transition-all">
              <Mic size={22} />
            </button>
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="bg-[var(--accent-primary)] text-white p-3 rounded-2xl shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tutor;
