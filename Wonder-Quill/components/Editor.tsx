import React, { useState, useRef } from 'react';
import { streamStoryContinuation } from '../services/geminiService';
import { Button } from './Button';
import { PenTool, Wand2, Sparkles, Loader2 } from 'lucide-react';

interface EditorProps {
  content: string;
  setContent: (text: string) => void;
  title: string;
  setTitle: (text: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ content, setContent, title, setTitle }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [instruction, setInstruction] = useState('');
  const [showAIInput, setShowAIInput] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleAIContinue = async () => {
    if (!instruction.trim()) {
      // If no instruction, default to simple continuation
      // But let's require instruction for better control in this UI
      if (!showAIInput) {
        setShowAIInput(true);
        return;
      }
    }
    
    setIsGenerating(true);
    let newContent = content;
    
    // Add a newline if not present
    if (newContent && !newContent.endsWith('\n')) {
      newContent += '\n';
    }

    try {
      await streamStoryContinuation(content, instruction || "Continue the story naturally.", (chunk) => {
        newContent += chunk;
        setContent(newContent);
        // Auto scroll to bottom
        if (textareaRef.current) {
          textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
        }
      });
      setInstruction('');
      setShowAIInput(false);
    } catch (e) {
      console.error(e);
      alert("Could not generate text.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full relative">
      <div className="mb-6">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled Story"
          className="w-full text-4xl font-bold text-slate-800 bg-transparent border-none outline-none placeholder-slate-300 font-serif"
        />
      </div>

      <div className="flex-1 relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Once upon a time..."
          className="flex-1 w-full p-8 text-lg leading-relaxed text-slate-700 resize-none outline-none font-serif placeholder-slate-300"
          spellCheck={false}
        />
        
        {/* Floating AI Toolbar at bottom of editor */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl">
          <div className={`bg-white/90 backdrop-blur-md border border-slate-200 shadow-xl rounded-2xl p-2 transition-all duration-300 ${showAIInput ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'}`}>
             <div className="flex items-center gap-2">
                <div className="bg-indigo-100 p-2 rounded-lg">
                  <Sparkles size={20} className="text-indigo-600" />
                </div>
                <input 
                  type="text" 
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAIContinue()}
                  placeholder="What happens next? (e.g., 'Introduce a villain')"
                  className="flex-1 bg-transparent border-none outline-none text-sm text-slate-700 placeholder-slate-400"
                  autoFocus={showAIInput}
                />
                <Button size="sm" onClick={handleAIContinue} disabled={isGenerating || !instruction.trim()}>
                  {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                </Button>
             </div>
          </div>

          {!showAIInput && (
             <div className="flex justify-center mt-4">
                <button 
                  onClick={() => setShowAIInput(true)}
                  className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full shadow-lg transition-all hover:scale-105"
                >
                  <Sparkles size={16} />
                  <span>AI Assist</span>
                </button>
             </div>
          )}
        </div>
      </div>
      
      <div className="mt-2 text-right text-xs text-slate-400 font-mono">
        {content.length} characters | {content.split(/\s+/).filter(w => w.length > 0).length} words
      </div>
    </div>
  );
};