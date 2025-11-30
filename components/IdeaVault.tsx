
import React, { useState } from 'react';
import { Idea } from '../types';
import { Lightbulb, Plus, Tag, Search, Archive, Sparkles } from 'lucide-react';
import { quickTextEdit } from '../services/geminiService';

const initialIdeas: Idea[] = [
  { id: '1', title: 'The Clockwork Heart', body: 'A steampunk romance where hearts are literally mechanical. What happens if one breaks?', tags: ['Steampunk', 'Romance'], mood: 'Melancholic' },
  { id: '2', title: 'Mars Colony 4', body: 'Mystery thriller on a failed colony. The survivor isn\'t alone.', tags: ['Sci-Fi', 'Thriller'], mood: 'Suspense' },
];

const IdeaVault: React.FC = () => {
  const [ideas, setIdeas] = useState<Idea[]>(initialIdeas);
  const [search, setSearch] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleCreate = () => {
    if (!newTitle) return;
    const newIdea: Idea = {
      id: Date.now().toString(),
      title: newTitle,
      body: newBody,
      tags: [],
      mood: 'Neutral'
    };
    setIdeas([newIdea, ...ideas]);
    setNewTitle('');
    setNewBody('');
  };

  const handleAiSuggest = async () => {
    setIsSuggesting(true);
    try {
        const suggestion = await quickTextEdit(
            ideas.map(i => i.title + ": " + i.body).join('\n'), 
            "Analyze these story ideas and suggest 3 new unique concepts that fit this author's style. Keep it brief and high-concept."
        );
        setNewBody(suggestion);
        setNewTitle("AI Concept Batch " + new Date().toLocaleDateString());
    } catch (e) {
        console.error(e);
    } finally {
        setIsSuggesting(false);
    }
  };

  const filteredIdeas = ideas.filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.body.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-10 max-w-6xl mx-auto bg-[#0c0a09] min-h-screen">
      <div className="flex justify-between items-end mb-10 border-b border-stone-800 pb-6">
        <div>
            <h1 className="text-3xl font-bold text-stone-100 font-serif flex items-center gap-3">
                <span className="p-2 bg-amber-700 text-stone-100 rounded-md shadow-md"><Lightbulb size={20} /></span>
                Idea Vault
            </h1>
            <p className="text-stone-500 mt-2 font-light">Repository for concepts, fragments, and narrative seeds.</p>
        </div>
        <button 
            onClick={handleAiSuggest} 
            disabled={isSuggesting}
            className="flex items-center gap-2 text-stone-300 hover:text-white bg-amber-900/30 hover:bg-amber-900/50 px-5 py-2.5 rounded-md transition-colors text-sm font-bold uppercase tracking-wider border border-amber-900/50 disabled:opacity-50"
        >
            <Sparkles size={16} className={isSuggesting ? "animate-pulse" : ""} />
            {isSuggesting ? "Synthesizing..." : "Spark New Concepts"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Create Panel */}
        <div className="bg-[#1c1917] p-6 rounded-md border border-stone-800 shadow-sm h-fit sticky top-6">
            <h2 className="font-bold text-sm uppercase tracking-wider mb-4 text-stone-500 border-b border-stone-800 pb-2">Quick Capture</h2>
            <div className="space-y-4">
                <input 
                    type="text" 
                    placeholder="Working Title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-md border border-stone-700 focus:ring-1 focus:ring-amber-900 focus:border-amber-900 outline-none text-stone-200 placeholder-stone-600 bg-[#0c0a09] font-serif"
                />
                <textarea 
                    placeholder="Elaborate on the concept..."
                    value={newBody}
                    onChange={(e) => setNewBody(e.target.value)}
                    className="w-full h-40 px-4 py-3 rounded-md border border-stone-700 focus:ring-1 focus:ring-amber-900 focus:border-amber-900 outline-none resize-none text-stone-200 placeholder-stone-600 bg-[#0c0a09]"
                />
                <button 
                    onClick={handleCreate}
                    className="w-full bg-stone-200 text-stone-900 py-3 rounded-md font-bold uppercase tracking-wider text-xs hover:bg-white transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                    <Plus size={16} /> Archive to Vault
                </button>
            </div>
        </div>

        {/* List */}
        <div className="md:col-span-2 space-y-6">
            <div className="relative">
                <Search className="absolute left-4 top-3.5 text-stone-500" size={18} />
                <input 
                    type="text" 
                    placeholder="Search archives..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-md border border-stone-800 focus:outline-none focus:border-stone-600 bg-[#1c1917] shadow-sm text-stone-300 placeholder-stone-600"
                />
            </div>

            <div className="grid grid-cols-1 gap-5">
                {filteredIdeas.map(idea => (
                    <div key={idea.id} className="bg-[#1c1917] p-6 rounded-md border border-stone-800 shadow-sm hover:border-stone-600 transition-colors group relative">
                        <div className="flex justify-between items-start mb-3">
                            <h3 className="font-bold text-stone-200 text-xl font-serif">{idea.title}</h3>
                            <span className="text-[10px] uppercase tracking-widest font-bold bg-stone-900 text-stone-500 px-2 py-1 rounded-sm border border-stone-800">{idea.mood}</span>
                        </div>
                        <p className="text-stone-400 leading-relaxed mb-5 font-light">{idea.body}</p>
                        <div className="flex items-center gap-2 border-t border-stone-800 pt-3">
                            {idea.tags.map(tag => (
                                <span key={tag} className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wide text-amber-500 bg-amber-950/30 px-2 py-1 rounded-sm border border-amber-900/50">
                                    <Tag size={10} /> {tag}
                                </span>
                            ))}
                        </div>
                        <button className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-2 text-stone-500 hover:text-red-400 hover:bg-red-950/30 rounded-sm transition-all">
                            <Archive size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};

export default IdeaVault;
