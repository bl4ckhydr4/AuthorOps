
import React, { useState } from 'react';
import { Upload, Wand2, Book, Tag, FileText, Calculator, Download, Loader2 } from 'lucide-react';
import { optimizeMetadata } from '../services/geminiService';
import { PublishingMetadata } from '../types';

const PublishingCenter: React.FC = () => {
    const [metadata, setMetadata] = useState<PublishingMetadata>({
        title: '',
        subtitle: '',
        author: '',
        description: '',
        keywords: Array(7).fill(''),
        categories: [],
        pageCount: 300,
        trimSize: '6x9'
    });
    const [synopsis, setSynopsis] = useState('');
    const [isOptimizing, setIsOptimizing] = useState(false);

    const handleKeywordChange = (index: number, value: string) => {
        const newKeywords = [...metadata.keywords];
        newKeywords[index] = value;
        setMetadata({ ...metadata, keywords: newKeywords });
    };

    const handleOptimize = async () => {
        if (!synopsis) return;
        setIsOptimizing(true);
        try {
            const result = await optimizeMetadata(synopsis);
            setMetadata(prev => ({
                ...prev,
                keywords: result.keywords.slice(0, 7),
                description: result.description
            }));
        } catch (e) {
            console.error("Optimization failed", e);
        } finally {
            setIsOptimizing(false);
        }
    };

    const calculateSpineWidth = () => {
        // Approximate calculation for standard cream paper (0.00225 inch/page)
        const spine = metadata.pageCount * 0.00225;
        return spine.toFixed(3);
    };

    const handleExport = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(metadata, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "kdp_package.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    return (
        <div className="p-8 max-w-5xl mx-auto min-h-full bg-[#0c0a09]">
             <div className="flex justify-between items-end border-b border-stone-800 pb-6 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-stone-100 font-serif flex items-center gap-3">
                        <span className="p-2 bg-stone-800 text-stone-400 rounded-md shadow-lg border border-stone-700"><Upload size={20} /></span>
                        Publishing Center
                    </h1>
                    <p className="text-stone-500 mt-2 font-light">Prepare your manuscript for KDP deployment with AI-assisted metadata.</p>
                </div>
                <button onClick={handleExport} className="flex items-center gap-2 bg-stone-200 hover:bg-white text-stone-900 px-5 py-2.5 rounded shadow-md text-sm font-bold uppercase tracking-wider transition-colors">
                    <Download size={16} /> Export Package
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Column: Metadata Inputs */}
                <div className="lg:col-span-2 space-y-8">
                    
                    {/* Core Metadata */}
                    <div className="bg-[#1c1917] p-6 rounded-md border border-stone-800 shadow-sm">
                        <h2 className="text-lg font-bold text-stone-200 mb-6 font-serif flex items-center gap-2 border-b border-stone-800 pb-2">
                            <Book size={18} className="text-amber-600"/> Book Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Book Title</label>
                                <input type="text" className="w-full p-3 bg-[#0c0a09] border border-stone-700 rounded text-stone-200 focus:border-amber-700 focus:ring-1 focus:ring-amber-900/50 outline-none" placeholder="Enter title..." value={metadata.title} onChange={e => setMetadata({...metadata, title: e.target.value})} />
                            </div>
                             <div className="space-y-1">
                                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Subtitle</label>
                                <input type="text" className="w-full p-3 bg-[#0c0a09] border border-stone-700 rounded text-stone-200 focus:border-amber-700 focus:ring-1 focus:ring-amber-900/50 outline-none" placeholder="Enter subtitle..." value={metadata.subtitle} onChange={e => setMetadata({...metadata, subtitle: e.target.value})}/>
                            </div>
                        </div>
                        <div className="space-y-1 mb-4">
                            <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Author Name</label>
                            <input type="text" className="w-full p-3 bg-[#0c0a09] border border-stone-700 rounded text-stone-200 focus:border-amber-700 focus:ring-1 focus:ring-amber-900/50 outline-none" placeholder="e.g. J.R.R. Tolkien" value={metadata.author} onChange={e => setMetadata({...metadata, author: e.target.value})}/>
                        </div>
                    </div>

                    {/* Optimization Section */}
                    <div className="bg-amber-950/20 p-6 rounded-md border border-amber-900/30 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                             <h2 className="text-lg font-bold text-stone-200 font-serif flex items-center gap-2">
                                <Wand2 size={18} className="text-amber-600"/> AI Optimization
                            </h2>
                            <button 
                                onClick={handleOptimize}
                                disabled={isOptimizing || !synopsis}
                                className="bg-amber-800 hover:bg-amber-700 disabled:opacity-50 text-stone-200 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded flex items-center gap-2 transition-colors shadow-sm border border-amber-700"
                            >
                                {isOptimizing ? <Loader2 size={14} className="animate-spin"/> : <Wand2 size={14} />}
                                Auto-Fill Metadata
                            </button>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Book Synopsis (Input)</label>
                            <textarea 
                                className="w-full p-3 bg-[#0c0a09] border border-stone-700 rounded text-stone-200 focus:border-amber-700 focus:ring-1 focus:ring-amber-900/50 outline-none h-24 resize-none placeholder-stone-600" 
                                placeholder="Paste your plot summary here to generate keywords and description..."
                                value={synopsis}
                                onChange={e => setSynopsis(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Keywords */}
                    <div className="bg-[#1c1917] p-6 rounded-md border border-stone-800 shadow-sm">
                        <h2 className="text-lg font-bold text-stone-200 mb-6 font-serif flex items-center gap-2 border-b border-stone-800 pb-2">
                            <Tag size={18} className="text-amber-600"/> KDP Keywords (7 Slots)
                        </h2>
                        <div className="space-y-3">
                            {metadata.keywords.map((kw, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <span className="text-stone-500 font-mono text-xs w-4">{i + 1}.</span>
                                    <input 
                                        type="text" 
                                        className="flex-1 p-2 bg-[#0c0a09] border border-stone-700 rounded text-stone-200 text-sm focus:border-amber-700 outline-none placeholder-stone-600"
                                        placeholder={`Keyword phrase ${i+1}`}
                                        value={kw}
                                        onChange={(e) => handleKeywordChange(i, e.target.value)}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                     {/* Description */}
                     <div className="bg-[#1c1917] p-6 rounded-md border border-stone-800 shadow-sm">
                        <h2 className="text-lg font-bold text-stone-200 mb-6 font-serif flex items-center gap-2 border-b border-stone-800 pb-2">
                            <FileText size={18} className="text-amber-600"/> Description (HTML)
                        </h2>
                        <textarea 
                             className="w-full p-4 bg-[#0c0a09] border border-stone-700 rounded text-stone-200 focus:border-amber-700 focus:ring-1 focus:ring-amber-900/50 outline-none h-64 font-mono text-sm leading-relaxed"
                             value={metadata.description}
                             onChange={e => setMetadata({...metadata, description: e.target.value})}
                        />
                    </div>
                </div>

                {/* Right Column: Print Specs */}
                <div className="space-y-8">
                     <div className="bg-[#1c1917] p-6 rounded-md border border-stone-800 shadow-sm sticky top-6">
                        <h2 className="text-lg font-bold text-stone-200 mb-6 font-serif flex items-center gap-2 border-b border-stone-800 pb-2">
                            <Calculator size={18} className="text-amber-600"/> Print Calculator
                        </h2>
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Trim Size</label>
                                <select 
                                    className="w-full p-2 bg-[#0c0a09] border border-stone-700 rounded text-stone-200 outline-none"
                                    value={metadata.trimSize}
                                    onChange={e => setMetadata({...metadata, trimSize: e.target.value})}
                                >
                                    <option>5 x 8 in</option>
                                    <option>5.25 x 8 in</option>
                                    <option>5.5 x 8.5 in</option>
                                    <option>6 x 9 in</option>
                                </select>
                            </div>
                             <div className="space-y-1">
                                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Page Count</label>
                                <input 
                                    type="number" 
                                    className="w-full p-2 bg-[#0c0a09] border border-stone-700 rounded text-stone-200 outline-none" 
                                    value={metadata.pageCount}
                                    onChange={e => setMetadata({...metadata, pageCount: parseInt(e.target.value) || 0})}
                                />
                            </div>

                            <div className="mt-6 p-4 bg-stone-900 rounded text-stone-100 border border-stone-800">
                                <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">Est. Spine Width</p>
                                <p className="text-3xl font-serif font-bold text-amber-500">{calculateSpineWidth()} <span className="text-sm font-sans font-normal text-stone-400">inches</span></p>
                            </div>

                            <div className="mt-4 pt-4 border-t border-stone-800 text-xs text-stone-500 leading-relaxed">
                                Calculation based on standard cream paper (50lb). Actual width may vary by print facility.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PublishingCenter;
