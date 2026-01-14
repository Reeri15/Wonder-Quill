import React, { useState } from 'react';
import { generateSceneImage } from '../services/geminiService';
import { GeneratedImage } from '../types';
import { Button } from './Button';
import { ImageIcon, Download, Trash2, Wand2 } from 'lucide-react';

export const Visualizer: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [gallery, setGallery] = useState<GeneratedImage[]>([]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const base64Url = await generateSceneImage(prompt);
      if (base64Url) {
        const newImage: GeneratedImage = {
          id: Date.now().toString(),
          url: base64Url,
          prompt: prompt,
          timestamp: Date.now()
        };
        setGallery(prev => [newImage, ...prev]);
        setPrompt('');
      }
    } catch (e) {
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    setGallery(prev => prev.filter(img => img.id !== id));
  };

  return (
    <div className="h-full flex flex-col p-6 max-w-6xl mx-auto w-full animate-in fade-in duration-500">
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Visualizer</h2>
        <p className="text-slate-500">Bring your scenes and characters to life using Gemini's image generation capabilities.</p>
      </div>

      <div className="flex gap-4 mb-10 max-w-3xl mx-auto w-full">
        <div className="relative flex-1">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
            placeholder="Describe a scene: 'A cyberpunk street market in rain, neon lights...'"
            className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 pr-12 text-lg focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all shadow-sm"
          />
          <Wand2 className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        </div>
        <Button 
          onClick={handleGenerate} 
          disabled={!prompt.trim() || isGenerating} 
          isLoading={isGenerating}
          className="h-full px-8 text-lg"
        >
          Generate
        </Button>
      </div>

      {gallery.length === 0 && !isGenerating ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 m-4">
          <ImageIcon size={64} className="mb-4 opacity-50" />
          <p className="text-xl font-medium text-slate-400">Your gallery is empty</p>
          <p className="mt-2 text-slate-400">Enter a prompt above to create your first visual.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
          {isGenerating && (
             <div className="aspect-square bg-slate-100 rounded-2xl animate-pulse flex items-center justify-center border border-slate-200">
               <span className="text-slate-400 font-medium">Dreaming...</span>
             </div>
          )}
          {gallery.map((img) => (
            <div key={img.id} className="group relative aspect-square bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
              <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                <p className="text-white text-sm line-clamp-2 mb-4">{img.prompt}</p>
                <div className="flex space-x-2">
                  <a 
                    href={img.url} 
                    download={`muse-ai-${img.id}.png`}
                    className="flex-1 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white py-2 rounded-lg flex items-center justify-center text-sm font-medium transition-colors"
                  >
                    <Download size={16} className="mr-2" /> Save
                  </a>
                  <button 
                    onClick={() => handleDelete(img.id)}
                    className="bg-red-500/80 hover:bg-red-500 text-white p-2 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};