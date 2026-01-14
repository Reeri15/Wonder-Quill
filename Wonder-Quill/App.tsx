import React, { useState } from 'react';
import { AppMode, EditorState } from './types';
import { Editor } from './components/Editor';
import { ChatInterface } from './components/ChatInterface';
import { Visualizer } from './components/Visualizer';
import { AnalysisView } from './components/AnalysisView';
import { PenTool, MessageSquare, Image as ImageIcon, BarChart3, Feather } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.EDITOR);
  const [editorState, setEditorState] = useState<EditorState>({
    title: '',
    content: ''
  });

  const updateContent = (text: string) => setEditorState(prev => ({ ...prev, content: text }));
  const updateTitle = (text: string) => setEditorState(prev => ({ ...prev, title: text }));

  const NavItem = ({ m, icon: Icon, label }: { m: AppMode; icon: React.ElementType; label: string }) => (
    <button
      onClick={() => setMode(m)}
      className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 w-full mb-4 ${
        mode === m 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
          : 'text-slate-400 hover:bg-slate-200 hover:text-slate-600'
      }`}
    >
      <Icon size={24} strokeWidth={2} />
      <span className="text-[10px] font-medium mt-1">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Sidebar */}
      <nav className="w-20 bg-white border-r border-slate-200 flex flex-col items-center py-6 z-10 shadow-sm">
        <div className="mb-8 p-2 bg-indigo-50 rounded-lg text-indigo-600">
          <Feather size={28} />
        </div>
        
        <NavItem m={AppMode.EDITOR} icon={PenTool} label="Write" />
        <NavItem m={AppMode.BRAINSTORM} icon={MessageSquare} label="Chat" />
        <NavItem m={AppMode.VISUALIZE} icon={ImageIcon} label="Visuals" />
        <NavItem m={AppMode.ANALYZE} icon={BarChart3} label="Analyze" />

        <div className="mt-auto">
          {/* Settings or Profile could go here */}
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        {mode === AppMode.EDITOR && (
          <div className="flex-1 overflow-y-auto p-8 animate-in fade-in zoom-in-95 duration-300">
             <Editor 
                content={editorState.content} 
                setContent={updateContent}
                title={editorState.title}
                setTitle={updateTitle}
             />
          </div>
        )}
        
        {/* Split View logic for Chat/Brainstorming to allow reference while writing? 
            For now, let's keep them as full focused views as per "Clean distraction-free" goal,
            but maybe Chat overlays? The requirements didn't specify, so tabbed view is safer for complexity.
        */}

        {mode === AppMode.BRAINSTORM && (
          <div className="flex-1 p-6 max-w-4xl mx-auto w-full animate-in slide-in-from-right-4 duration-300">
             <ChatInterface />
          </div>
        )}

        {mode === AppMode.VISUALIZE && (
           <div className="flex-1 overflow-y-auto bg-slate-50">
             <Visualizer />
           </div>
        )}

        {mode === AppMode.ANALYZE && (
          <div className="flex-1 overflow-y-auto bg-slate-50">
            <AnalysisView storyText={editorState.content} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;