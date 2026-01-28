
import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, FileUp, User, BrainCircuit, BookOpen, X, Info, MicOff, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { getTutorResponse, generateSpeech } from '../services/geminiService';
import { Message, Material } from '../types';

interface TutorProps {
  onNavigateToMaterials: () => void;
  activeMaterials: Material[];
  onRecordHistory: (query: string) => void;
}

// Audio helper functions for PCM decoding
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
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
  const [isRecording, setIsRecording] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioSourceRef.current) audioSourceRef.current.stop();
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  // Initialize Speech Recognition for Input
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setInput(prev => prev + (prev ? ' ' : '') + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Failed to start recognition:", err);
      }
    }
  };

  const stopSpeaking = () => {
    if (audioSourceRef.current) {
      audioSourceRef.current.stop();
      audioSourceRef.current = null;
    }
    setSpeakingMsgId(null);
  };

  const handleSpeak = async (text: string, id: string) => {
    if (speakingMsgId === id) {
      stopSpeaking();
      return;
    }

    stopSpeaking();
    setIsSynthesizing(id);

    try {
      const base64Audio = await generateSpeech(text);
      if (!base64Audio) throw new Error("Could not generate audio");

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      const audioBuffer = await decodeAudioData(
        decodeBase64(base64Audio),
        audioContextRef.current,
        24000,
        1
      );

      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        setSpeakingMsgId(null);
      };

      audioSourceRef.current = source;
      source.start(0);
      setSpeakingMsgId(id);
    } catch (err) {
      console.error("Playback error:", err);
    } finally {
      setIsSynthesizing(null);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    if (isRecording) {
      recognitionRef.current?.stop();
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: input,
      timestamp: new Date(),
      referencedMaterials: activeMaterials.length > 0 ? activeMaterials.map(m => m.name) : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    onRecordHistory(input);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        parts: [{ text: m.content }]
      }));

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
                  p-4 rounded-3xl shadow-sm text-sm leading-relaxed whitespace-pre-wrap relative group
                  ${msg.sender === 'user' ? 'bg-[var(--accent-primary)] text-white' : 'bg-white border border-[var(--border)]'}
                `}>
                  {msg.content}

                  {/* Optional Voice Control for AI */}
                  {msg.sender === 'ai' && (
                    <button 
                      onClick={() => handleSpeak(msg.content, msg.id)}
                      className={`
                        absolute -right-12 top-0 p-2 rounded-xl transition-all shadow-sm
                        ${speakingMsgId === msg.id ? 'bg-rose-500 text-white' : 'bg-white text-[var(--text-dim)] hover:text-[var(--accent-primary)] border border-[var(--border)]'}
                        ${isSynthesizing === msg.id ? 'opacity-50 cursor-wait' : 'opacity-0 group-hover:opacity-100'}
                      `}
                      title={speakingMsgId === msg.id ? "Stop Listening" : "Listen to Answer"}
                    >
                      {isSynthesizing === msg.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : speakingMsgId === msg.id ? (
                        <VolumeX size={16} />
                      ) : (
                        <Volume2 size={16} />
                      )}
                    </button>
                  )}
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
          
          <div className={`
            bg-[var(--bg-card)] border rounded-3xl p-2 shadow-xl transition-all flex items-center gap-2
            ${isRecording ? 'border-rose-400 ring-4 ring-rose-100' : 'border-[var(--border)] focus-within:ring-2 focus-within:ring-[var(--accent-primary)]/20'}
          `}>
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
              placeholder={isRecording ? "Listening to your question..." : (activeMaterials.length > 0 ? "Ask about your active materials..." : "Ask me anything...")}
              className="flex-1 bg-transparent border-none outline-none text-sm p-3 placeholder:text-[var(--text-dim)]"
            />
            
            <button 
              onClick={toggleRecording}
              title={isRecording ? "Stop Recording" : "Voice Input"}
              className={`
                p-3 rounded-2xl transition-all relative
                ${isRecording ? 'bg-rose-500 text-white animate-pulse' : 'text-[var(--text-dim)] hover:bg-gray-50'}
              `}
            >
              {isRecording ? <MicOff size={22} /> : <Mic size={22} />}
              {isRecording && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full border-2 border-white" />
              )}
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
