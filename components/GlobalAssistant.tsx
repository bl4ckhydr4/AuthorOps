
import React, { useState, useRef, useEffect } from 'react';
import { Mic, Send, X, Bot, Sparkles, Briefcase, Image as ImageIcon, Search, Volume2, StopCircle, User } from 'lucide-react';
import { connectLiveSession, groundedSearch } from '../services/geminiService';
import { ChatMessage } from '../types';

interface GlobalAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

const GlobalAssistant: React.FC<GlobalAssistantProps> = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState<'chat' | 'voice'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  
  // Voice Session References
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const stopVoiceSession = () => {
    if (sessionRef.current) {
        // We can't strictly "close" the session object easily if the API doesn't expose it, 
        // but we can stop our local tracking.
        // In a real implementation, you'd call session.close() if available or just stop sending audio.
        setIsLiveConnected(false);
        sessionRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
  };

  const startVoiceSession = async () => {
    try {
        setIsLiveConnected(true);
        const { session, audioContext } = await connectLiveSession((text) => {
            // Optional: Handle realtime transcription updates here
             console.log("Transcript:", text);
        });
        sessionRef.current = session;
        audioContextRef.current = audioContext;
    } catch (e) {
        console.error("Voice connection failed", e);
        setIsLiveConnected(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent, overrideText?: string) => {
    if (e) e.preventDefault();
    const textToSend = overrideText || input;
    if (!textToSend.trim()) return;

    // Add User Message
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: textToSend, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
        // Use Grounded Search for contact info or general queries
        const { text, urls } = await groundedSearch(textToSend);
        
        const modelMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: text,
            groundingUrls: urls,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, modelMsg]);

    } catch (error) {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I encountered an error connecting to the intelligence network.", timestamp: Date.now() }]);
    } finally {
        setIsThinking(false);
    }
  };

  // Auto-scroll to bottom
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Clean up voice on unmount
  useEffect(() => {
      return () => stopVoiceSession();
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed top-0 right-0 h-full w-[400px] bg-[#1c1917] border-l border-stone-800 shadow-2xl z-50 flex flex-col text-stone-200 font-sans transition-transform duration-300">
      
      {/* Header */}
      <div className="p-4 border-b border-stone-800 flex items-center justify-between bg-[#292524]">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-amber-800 flex items-center justify-center shadow-lg">
                <Bot size={18} className="text-white" />
            </div>
            <div>
                <h3 className="font-bold text-sm text-stone-100">AI Assistant</h3>
                <p className="text-[10px] text-stone-400 uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Online
                </p>
            </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-stone-800 rounded-full transition-colors">
            <X size={18} className="text-stone-400" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex p-2 gap-2 bg-[#1c1917]">
          <button 
            onClick={() => { stopVoiceSession(); setMode('chat'); }}
            className={`flex-1 py-2 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${mode === 'chat' ? 'bg-stone-800 text-stone-50 border border-stone-700' : 'text-stone-500 hover:bg-stone-900'}`}
          >
              <Send size={14} /> Chat
          </button>
          <button 
            onClick={() => setMode('voice')}
            className={`flex-1 py-2 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${mode === 'voice' ? 'bg-amber-900/30 text-amber-500 border border-amber-900/50' : 'text-stone-500 hover:bg-stone-900'}`}
          >
              <Mic size={14} /> Voice
          </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden relative bg-[#171514]">
        
        {/* CHAT MODE */}
        {mode === 'chat' && (
            <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                    {messages.length === 0 && (
                        <div className="mt-10 text-center space-y-4 opacity-50">
                            <Sparkles className="mx-auto text-amber-700" size={40} />
                            <p className="text-sm font-serif italic text-stone-400">"How can I assist your creative process today?"</p>
                        </div>
                    )}
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <div className={`max-w-[85%] p-3 rounded-lg text-sm leading-relaxed ${
                                msg.role === 'user' 
                                ? 'bg-stone-800 text-stone-100 border border-stone-700' 
                                : 'bg-[#292524] text-stone-300 border border-stone-800'
                            }`}>
                                {msg.text}
                            </div>
                            {msg.groundingUrls && (
                                <div className="mt-2 flex flex-wrap gap-2 max-w-[85%]">
                                    {msg.groundingUrls.map((url, i) => (
                                        <a key={i} href={url.uri} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[10px] bg-stone-900 text-amber-600 px-2 py-1 rounded border border-stone-800 hover:border-amber-900 transition-colors">
                                            <Search size={10} /> {url.title}
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    {isThinking && (
                        <div className="flex items-center gap-2 text-xs text-stone-500 ml-2">
                             <span className="w-1.5 h-1.5 bg-stone-500 rounded-full animate-bounce"></span>
                             <span className="w-1.5 h-1.5 bg-stone-500 rounded-full animate-bounce delay-75"></span>
                             <span className="w-1.5 h-1.5 bg-stone-500 rounded-full animate-bounce delay-150"></span>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="p-3 border-t border-stone-800 bg-[#1c1917] overflow-x-auto whitespace-nowrap scrollbar-hide">
                    <button onClick={() => handleSendMessage(undefined, "Find contact info for literary agents specializing in Sci-Fi")} className="inline-flex items-center gap-2 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 rounded-full text-[10px] font-bold uppercase tracking-wide text-stone-300 border border-stone-700 mr-2 transition-colors">
                        <User size={12} className="text-amber-600" /> Find Agents
                    </button>
                    <button onClick={() => handleSendMessage(undefined, "Generate 3 Facebook ad copy variations for a mystery novel")} className="inline-flex items-center gap-2 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 rounded-full text-[10px] font-bold uppercase tracking-wide text-stone-300 border border-stone-700 mr-2 transition-colors">
                        <Briefcase size={12} className="text-amber-600" /> Marketing Ads
                    </button>
                     <button onClick={() => handleSendMessage(undefined, "Suggest illustration concepts for a futuristic city cover")} className="inline-flex items-center gap-2 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 rounded-full text-[10px] font-bold uppercase tracking-wide text-stone-300 border border-stone-700 mr-2 transition-colors">
                        <ImageIcon size={12} className="text-amber-600" /> Art Ideas
                    </button>
                </div>

                {/* Input */}
                <div className="p-4 bg-[#1c1917] border-t border-stone-800">
                    <form onSubmit={handleSendMessage} className="relative">
                        <input 
                            type="text" 
                            className="w-full bg-[#100f0e] border border-stone-800 rounded-md py-3 pl-4 pr-10 text-stone-200 placeholder-stone-600 text-sm focus:border-amber-800 focus:ring-1 focus:ring-amber-900 outline-none transition-all"
                            placeholder="Type a command..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                        />
                        <button type="submit" disabled={isThinking} className="absolute right-2 top-2.5 text-stone-500 hover:text-amber-600 p-1">
                            <Send size={16} />
                        </button>
                    </form>
                </div>
            </div>
        )}

        {/* VOICE MODE */}
        {mode === 'voice' && (
             <div className="h-full flex flex-col items-center justify-center p-8 bg-gradient-to-b from-[#1c1917] to-[#292524]">
                <div className={`w-40 h-40 rounded-full flex items-center justify-center mb-8 relative transition-all duration-500 ${isLiveConnected ? 'shadow-[0_0_60px_rgba(217,119,6,0.2)]' : ''}`}>
                     {/* Pulse Rings */}
                     {isLiveConnected && (
                         <>
                            <div className="absolute inset-0 rounded-full border border-amber-500/30 animate-ping opacity-20"></div>
                            <div className="absolute inset-4 rounded-full border border-amber-500/50 animate-ping delay-75 opacity-20"></div>
                         </>
                     )}
                     
                     <div className={`w-32 h-32 rounded-full bg-stone-800 flex items-center justify-center z-10 border border-stone-700 ${isLiveConnected ? 'animate-pulse' : ''}`}>
                        <Volume2 size={48} className={isLiveConnected ? "text-amber-500" : "text-stone-600"} />
                     </div>
                </div>

                <h3 className="text-xl font-serif font-bold text-stone-100 mb-2">
                    {isLiveConnected ? "Listening..." : "Voice Mode Ready"}
                </h3>
                <p className="text-stone-500 text-sm text-center max-w-xs mb-10">
                    {isLiveConnected 
                        ? "Speak naturally. I can help with brainstorming, edits, and research in real-time." 
                        : "Connect to start a fluid conversation with the AI assistant."}
                </p>

                {!isLiveConnected ? (
                    <button 
                        onClick={startVoiceSession}
                        className="flex items-center gap-3 bg-amber-700 hover:bg-amber-600 text-white px-8 py-3 rounded-full font-bold uppercase tracking-wider shadow-lg transition-all transform hover:scale-105"
                    >
                        <Mic size={20} /> Start Session
                    </button>
                ) : (
                    <button 
                        onClick={stopVoiceSession}
                        className="flex items-center gap-3 bg-red-900/50 hover:bg-red-900 text-red-200 border border-red-800 px-8 py-3 rounded-full font-bold uppercase tracking-wider shadow-lg transition-all"
                    >
                        <StopCircle size={20} /> End Session
                    </button>
                )}
             </div>
        )}

      </div>
    </div>
  );
};

export default GlobalAssistant;
