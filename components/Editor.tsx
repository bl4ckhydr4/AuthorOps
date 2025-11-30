
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Save, Wand2, Search, RotateCcw, Check, AlignLeft, Bold, Italic, Loader2, ExternalLink, Download, History } from 'lucide-react';
import { quickTextEdit, complexAnalysis, groundedSearch } from '../services/geminiService';
import { ChatMessage } from '../types';

const Editor: React.FC = () => {
  const { id } = useParams();
  const [content, setContent] = useState<string>(`# Chapter 1: The Beginning\n\nThe neon lights flickered overhead, casting long shadows across the damp pavement. It was a Tuesday, the kind of Tuesday that felt like a Monday's hangover.\n\nDetective Miller adjusted his trench coat.`);
  const [aiSidebarOpen, setAiSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [version, setVersion] = useState('v1.2 (Current)');

  // Handle text selection for AI actions
  const handleSelect = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    const selected = target.value.substring(target.selectionStart, target.selectionEnd);
    if (selected) {
      setSelectedText(selected);
    }
  };

  const handleAiAction = async (action: 'rewrite' | 'expand' | 'fix') => {
    if (!selectedText) return;
    setIsLoading(true);
    let prompt = "";
    let result = "";

    try {
      if (action === 'rewrite') {
         prompt = "Rewrite this text to be more evocative and punchy, maintaining a literary tone.";
         result = await quickTextEdit(selectedText, prompt); // Use Flash Lite
      } else if (action === 'expand') {
         prompt = "Expand this scene with more sensory details about the environment, adhering to the existing style.";
         result = await complexAnalysis(selectedText, prompt); // Use Pro
      } else if (action === 'fix') {
         prompt = "Fix grammar and continuity errors without altering the voice.";
         result = await quickTextEdit(selectedText, prompt); // Use Flash Lite
      }

      setMessages(prev => [
        ...prev,
        { id: Date.now().toString(), role: 'user', text: `[${action.toUpperCase()}] "${selectedText.substring(0, 20)}..."`, timestamp: Date.now() },
        { id: (Date.now() + 1).toString(), role: 'model', text: result, timestamp: Date.now() }
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg = inputValue;
    setInputValue('');
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: userMsg, timestamp: Date.now() }]);
    setIsLoading(true);

    try {
        if (userMsg.toLowerCase().includes('search') || userMsg.toLowerCase().includes('fact') || userMsg.includes('?')) {
             const { text, urls } = await groundedSearch(userMsg);
             setMessages(prev => [...prev, { 
                 id: Date.now().toString(), 
                 role: 'model', 
                 text: text, 
                 groundingUrls: urls,
                 timestamp: Date.now() 
            }]);
        } else {
             const result = await complexAnalysis(content, `User Question: ${userMsg}\nAnswer the user based on the context of the story above.`);
             setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: result, timestamp: Date.now() }]);
        }

    } catch (e) {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Error processing request.", timestamp: Date.now() }]);
    } finally {
        setIsLoading(false);
    }
  };

  const handleExport = () => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = "chapter_export.md";
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    element.remove();
  };

  return (
    <div className="flex h-full bg-[#fdfbf9]">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Toolbar */}
        <div className="h-16 border-b border-stone-200 flex items-center justify-between px-6 bg-[#f5f5f4] shadow-sm z-10">
          <div className="flex items-center gap-3">
            <span className="font-serif font-bold text-stone-800 text-lg">The Silent Echo</span>
            <span className="text-stone-300">/</span>
            <div className="flex items-center gap-2 px-2 py-1 bg-white border border-stone-200 rounded text-xs font-medium text-stone-600 hover:border-stone-400 cursor-pointer">
                <History size={12} />
                <select 
                    value={version} 
                    onChange={(e) => setVersion(e.target.value)}
                    className="bg-transparent outline-none cursor-pointer"
                >
                    <option>v1.2 (Current)</option>
                    <option>v1.1 (Auto-save)</option>
                    <option>v1.0 (Original)</option>
                </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <button className="p-2 text-stone-500 hover:bg-stone-200 rounded-md transition-colors"><Bold size={18} /></button>
             <button className="p-2 text-stone-500 hover:bg-stone-200 rounded-md transition-colors"><Italic size={18} /></button>
             <div className="h-5 w-[1px] bg-stone-300 mx-3"></div>
             
             <button 
                onClick={handleExport}
                className="p-2 text-stone-500 hover:bg-stone-200 hover:text-stone-800 rounded-md transition-colors" title="Export Markdown"
             >
                <Download size={18} />
             </button>

             <button className="flex items-center gap-2 px-4 py-2 bg-stone-800 text-stone-50 rounded-md text-sm font-medium hover:bg-stone-700 transition-colors shadow-sm ml-2">
                <Save size={16} /> Save
             </button>
             <button 
                onClick={() => setAiSidebarOpen(!aiSidebarOpen)}
                className={`p-2 rounded-md transition-colors ml-2 ${aiSidebarOpen ? 'bg-amber-100 text-amber-900 border border-amber-200' : 'text-stone-500 hover:bg-stone-200'}`}
            >
                <Wand2 size={18} />
             </button>
          </div>
        </div>

        {/* Editor Surface */}
        <div className="flex-1 relative overflow-hidden bg-[#fdfbf9]">
            <div className="max-w-4xl mx-auto h-full shadow-sm bg-white border-x border-stone-100">
                <textarea 
                    className="w-full h-full p-12 resize-none focus:outline-none font-serif text-lg leading-loose text-stone-800 bg-transparent placeholder-stone-300 selection:bg-amber-100"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onSelect={handleSelect}
                    placeholder="Start writing..."
                    spellCheck={false}
                />
            </div>
            {/* Context Menu / Floating Action */}
            {selectedText && !isLoading && (
                <div className="absolute top-24 right-24 bg-white shadow-xl border border-stone-200 rounded-md p-1.5 animate-in fade-in zoom-in duration-200 z-10 flex flex-col gap-0.5 w-52">
                    <div className="text-[10px] font-bold text-stone-400 px-3 py-1.5 uppercase tracking-widest border-b border-stone-100 mb-1">Gemini Tools</div>
                    <button onClick={() => handleAiAction('rewrite')} className="flex items-center gap-3 px-3 py-2 text-sm text-stone-600 hover:bg-stone-50 hover:text-stone-900 rounded-sm text-left transition-colors">
                        <RotateCcw size={14} className="text-amber-700" /> Rewrite
                    </button>
                     <button onClick={() => handleAiAction('expand')} className="flex items-center gap-3 px-3 py-2 text-sm text-stone-600 hover:bg-stone-50 hover:text-stone-900 rounded-sm text-left transition-colors">
                        <AlignLeft size={14} className="text-amber-700"/> Expand Scene
                    </button>
                    <button onClick={() => handleAiAction('fix')} className="flex items-center gap-3 px-3 py-2 text-sm text-stone-600 hover:bg-stone-50 hover:text-stone-900 rounded-sm text-left transition-colors">
                        <Check size={14} className="text-amber-700" /> Fix Proofing
                    </button>
                </div>
            )}
        </div>
      </div>

      {/* AI Assistant Sidebar */}
      {aiSidebarOpen && (
        <div className="w-[400px] border-l border-stone-200 bg-[#f5f5f4] flex flex-col shadow-2xl z-20">
            <div className="p-5 border-b border-stone-200 bg-[#f0eeeb]">
                <h3 className="font-serif font-bold text-stone-800 flex items-center gap-2 text-lg">
                    <Wand2 size={18} className="text-amber-700"/> 
                    Research & Assistant
                </h3>
                <p className="text-xs text-stone-500 mt-1 uppercase tracking-wider font-medium">Powered by Gemini 1.5 Pro</p>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {messages.length === 0 && (
                    <div className="text-center text-stone-400 mt-20 px-6">
                        <div className="w-12 h-12 bg-stone-200 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Wand2 size={24} className="text-stone-400" />
                        </div>
                        <p className="mb-2 font-serif text-stone-600 italic">"Good writing is supposed to evoke sensation in the reader..."</p>
                        <p className="text-xs text-stone-500 uppercase tracking-wide mt-4">Select text to edit or ask questions below.</p>
                    </div>
                )}
                
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[90%] rounded-md p-4 text-sm leading-relaxed ${
                            msg.role === 'user' 
                            ? 'bg-stone-800 text-stone-50 shadow-md' 
                            : 'bg-white border border-stone-200 text-stone-800 shadow-sm'
                        }`}>
                            {msg.text}
                        </div>
                        {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                            <div className="mt-2 text-xs flex flex-wrap gap-2">
                                {msg.groundingUrls.map((url, i) => (
                                    <a key={i} href={url.uri} target="_blank" rel="noreferrer" className="flex items-center gap-1 bg-stone-200 hover:bg-stone-300 text-stone-700 px-2 py-1 rounded-sm border border-stone-300 transition-colors">
                                        <ExternalLink size={10} /> {url.title}
                                    </a>
                                ))}
                            </div>
                        )}
                        <span className="text-[10px] text-stone-400 mt-1.5 font-medium uppercase tracking-wider">{msg.role === 'user' ? 'You' : 'Gemini AI'}</span>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-stone-200 rounded-md p-3 shadow-sm flex items-center gap-3">
                            <Loader2 className="animate-spin text-amber-600" size={16} />
                            <span className="text-xs text-stone-500 font-medium">Analyzing context...</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-stone-200 bg-white">
                <form onSubmit={handleChatSubmit} className="relative">
                    <input 
                        type="text" 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Inquire..."
                        className="w-full pl-4 pr-10 py-3 rounded-md border border-stone-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none text-sm bg-stone-50 transition-all font-sans"
                    />
                    <button type="submit" disabled={isLoading} className="absolute right-2 top-2.5 p-1 text-stone-400 hover:text-amber-700 disabled:opacity-50 transition-colors">
                        <Search size={18} />
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default Editor;
