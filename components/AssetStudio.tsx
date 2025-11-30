
import React, { useState, useRef } from 'react';
import { Asset, AssetType } from '../types';
import { generateImagePro, editImage, generateVeoVideo, checkAndRequestApiKey } from '../services/geminiService';
import { Image as ImageIcon, Video, Wand2, Download, Trash2, Loader2, Sparkles, Film, PenTool } from 'lucide-react';

const AssetStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'generate' | 'edit' | 'video'>('generate');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [genSize, setGenSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [veoRatio, setVeoRatio] = useState<'16:9' | '9:16'>('16:9');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAction = async () => {
    if (!prompt && activeTab !== 'edit') return; 
    if (activeTab !== 'generate' && !selectedImage) return;

    setIsGenerating(true);
    try {
        let resultUrl = '';
        let type = AssetType.IMAGE;

        if (activeTab === 'generate') {
            await checkAndRequestApiKey();
            resultUrl = await generateImagePro(prompt, genSize);
        } else if (activeTab === 'edit') {
            if (!selectedImage) return;
            resultUrl = await editImage(selectedImage, prompt);
        } else if (activeTab === 'video') {
            if (!selectedImage) return;
            await checkAndRequestApiKey();
            type = AssetType.VIDEO;
            resultUrl = await generateVeoVideo(selectedImage, prompt, veoRatio);
        }

        const newAsset: Asset = {
            id: Date.now().toString(),
            type: type,
            url: resultUrl,
            prompt: prompt,
            createdAt: new Date().toLocaleDateString()
        };
        setAssets([newAsset, ...assets]);
        if (activeTab === 'generate') setPrompt('');
        
    } catch (error) {
        console.error("Asset Action Error", error);
        alert("Failed to generate/edit asset. Check console for details.");
    } finally {
        setIsGenerating(false);
    }
  };

  const TabButton = ({ id, label, icon: Icon }: { id: any, label: string, icon: any }) => (
    <button 
        onClick={() => setActiveTab(id)} 
        className={`flex-1 py-4 text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === id 
            ? 'border-b-2 border-stone-500 text-stone-200 bg-[#292524]' 
            : 'text-stone-500 hover:text-stone-300 hover:bg-[#1c1917] border-b-2 border-transparent'
        }`}
    >
        <Icon size={14} /> {label}
    </button>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto h-[calc(100vh-2rem)] flex flex-col bg-[#0c0a09]">
      <div className="mb-8 border-b border-stone-800 pb-6">
        <h1 className="text-3xl font-bold text-stone-100 font-serif flex items-center gap-3">
             <span className="p-2 bg-stone-800 text-stone-400 rounded-md shadow-lg border border-stone-700"><ImageIcon size={20} /></span>
             Illustration & Media Studio
        </h1>
        <p className="text-stone-500 mt-2 font-light">Generate high-fidelity visual assets and cinematic motion.</p>
      </div>

      <div className="flex gap-8 flex-1 min-h-0">
        
        {/* Left Control Panel */}
        <div className="w-[400px] bg-[#1c1917] border border-stone-800 rounded-md flex flex-col shadow-sm overflow-hidden flex-shrink-0">
            {/* Tabs */}
            <div className="flex border-b border-stone-800">
                <TabButton id="generate" label="Create" icon={Sparkles} />
                <TabButton id="edit" label="Modify" icon={PenTool} />
                <TabButton id="video" label="Animate" icon={Film} />
            </div>

            <div className="p-8 flex-1 flex flex-col gap-6 overflow-y-auto">
                
                {/* Mode Specific Inputs */}
                {activeTab === 'generate' && (
                    <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
                        <div className="bg-[#292524] p-5 rounded-md border border-stone-800">
                            <h4 className="font-bold text-stone-200 flex items-center gap-2 mb-2 font-serif">
                                <Sparkles size={16} className="text-amber-600" /> Professional Generation
                            </h4>
                            <p className="text-xs text-stone-400 leading-relaxed">Leverages Gemini 3 Pro Image for high-resolution cover art and concept visualizations.</p>
                        </div>
                        
                        <div>
                            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-3">Resolution Output</label>
                            <div className="flex gap-2">
                                {['1K', '2K', '4K'].map((s) => (
                                    <button 
                                        key={s} 
                                        onClick={() => setGenSize(s as any)}
                                        className={`flex-1 py-2 text-xs font-bold border rounded-sm transition-all ${
                                            genSize === s 
                                            ? 'bg-stone-800 text-stone-200 border-stone-600' 
                                            : 'bg-transparent text-stone-500 border-stone-800 hover:border-stone-600 hover:text-stone-300'
                                        }`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {(activeTab === 'edit' || activeTab === 'video') && (
                    <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
                         <div className={`p-5 rounded-md border bg-[#292524] border-stone-800`}>
                            <h4 className={`font-bold flex items-center gap-2 mb-2 font-serif text-stone-200`}>
                                {activeTab === 'edit' ? <ImageIcon size={16} className="text-amber-600"/> : <Video size={16} className="text-amber-600"/>}
                                {activeTab === 'edit' ? 'Intelligent Modification' : 'Cinematic Animation'}
                            </h4>
                            <p className={`text-xs text-stone-400 leading-relaxed`}>
                                {activeTab === 'edit' ? 'Refine existing imagery using natural language instructions.' : 'Transform static concept art into motion video using Veo.'}
                            </p>
                        </div>

                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-stone-800 rounded-md p-8 text-center cursor-pointer hover:border-stone-600 hover:bg-[#292524] transition-all group"
                        >
                            {selectedImage ? (
                                <div className="relative">
                                    <img src={selectedImage} alt="Selected" className="max-h-40 mx-auto rounded shadow-sm border border-stone-700" />
                                    <div className="absolute inset-0 bg-stone-950/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded">
                                        <p className="text-white text-xs font-bold uppercase tracking-wider">Change Source</p>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-stone-800 transition-colors border border-stone-800">
                                        <ImageIcon className="text-stone-600 group-hover:text-stone-400" />
                                    </div>
                                    <p className="text-sm text-stone-400 font-medium">Upload Source Material</p>
                                    <p className="text-xs text-stone-600 mt-1">Supports High-Res PNG/JPG</p>
                                </>
                            )}
                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                        </div>

                        {activeTab === 'video' && (
                             <div>
                                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-3">Aspect Ratio</label>
                                <div className="flex gap-2">
                                    {['16:9', '9:16'].map((r) => (
                                        <button 
                                            key={r} 
                                            onClick={() => setVeoRatio(r as any)}
                                            className={`flex-1 py-2 text-xs font-bold border rounded-sm transition-all ${
                                                veoRatio === r 
                                                 ? 'bg-stone-800 text-stone-200 border-stone-600' 
                                                 : 'bg-transparent text-stone-500 border-stone-800 hover:border-stone-600 hover:text-stone-300'
                                            }`}
                                        >
                                            {r}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-auto pt-6 border-t border-stone-800">
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">
                        {activeTab === 'edit' ? 'Modification Instruction' : 'Generation Prompt'}
                    </label>
                    <textarea 
                        className="w-full p-4 border border-stone-800 rounded-md text-sm focus:ring-1 focus:ring-amber-900 focus:border-amber-900 outline-none resize-none h-32 bg-[#0c0a09] text-stone-200 placeholder-stone-600"
                        placeholder={
                            activeTab === 'generate' ? "Describe the scene in detail..." :
                            activeTab === 'edit' ? "e.g., 'Change lighting to sunset'..." :
                            "e.g., 'Slow zoom in, dust motes floating'..."
                        }
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                    />
                    
                    <button 
                        onClick={handleAction}
                        disabled={isGenerating || (activeTab !== 'generate' && !selectedImage)}
                        className="w-full mt-4 bg-stone-200 hover:bg-white disabled:bg-stone-800 disabled:text-stone-600 disabled:cursor-not-allowed text-stone-900 py-3.5 rounded-md text-sm font-bold uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2"
                    >
                        {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                        {activeTab === 'generate' ? 'Generate Asset' : activeTab === 'edit' ? 'Execute Edit' : 'Render Video'}
                    </button>
                </div>

            </div>
        </div>

        {/* Right Gallery / Preview */}
        <div className="flex-1 bg-[#151312] rounded-md border-2 border-dashed border-stone-800 p-8 overflow-y-auto">
             {assets.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-stone-600">
                     <div className="p-4 bg-stone-900 rounded-full mb-4 border border-stone-800">
                        <ImageIcon size={32} className="opacity-50 text-stone-600" />
                     </div>
                     <p className="font-serif text-lg text-stone-500">Asset Library Empty</p>
                     <p className="text-sm mt-1">Generated works will be archived here.</p>
                 </div>
             ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                     {assets.map((asset) => (
                         <div key={asset.id} className="bg-[#1c1917] rounded-md shadow-sm border border-stone-800 overflow-hidden group hover:border-stone-600 transition-colors">
                             <div className="aspect-square bg-stone-950 relative">
                                 {asset.type === AssetType.VIDEO ? (
                                    <video src={asset.url} controls className="w-full h-full object-cover" />
                                 ) : (
                                    <img src={asset.url} alt={asset.prompt} className="w-full h-full object-cover" />
                                 )}
                                 <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                     <button className="p-1.5 bg-stone-900/80 text-white rounded-sm hover:bg-stone-950 backdrop-blur-sm">
                                         <Download size={14} />
                                     </button>
                                     <button className="p-1.5 bg-red-900/80 text-white rounded-sm hover:bg-red-950 backdrop-blur-sm">
                                         <Trash2 size={14} />
                                     </button>
                                 </div>
                             </div>
                             <div className="p-4">
                                 <div className="flex items-center gap-2 mb-2">
                                     <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-sm border ${
                                         asset.type === AssetType.VIDEO 
                                         ? 'bg-purple-900/30 text-purple-300 border-purple-900/50' 
                                         : 'bg-amber-900/30 text-amber-500 border-amber-900/50'
                                     }`}>
                                         {asset.type}
                                     </span>
                                     <span className="text-[10px] text-stone-500 font-medium">{asset.createdAt}</span>
                                 </div>
                                 <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed" title={asset.prompt}>{asset.prompt}</p>
                             </div>
                         </div>
                     ))}
                 </div>
             )}
        </div>
      </div>
    </div>
  );
};

export default AssetStudio;
