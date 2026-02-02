
import React, { useState } from 'react';
import { Artifact } from '../types';
import { ICONS } from '../constants';

interface ArtifactPanelProps {
  artifact: Artifact;
  onClose: () => void;
}

const ArtifactPanel: React.FC<ArtifactPanelProps> = ({ artifact, onClose }) => {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getIframeContent = () => {
    const isHtml = ['html', 'svg', 'react', 'jsx', 'tsx'].includes(artifact.language.toLowerCase());
    if (isHtml) {
      return `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <script src="https://cdn.tailwindcss.com"></script>
            <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap" rel="stylesheet">
            <style>
              body { font-family: 'Space Grotesk', sans-serif; margin: 0; padding: 0; background: #fff; }
              .wrap { padding: 20px; min-height: 100vh; }
              @media (min-width: 768px) { .wrap { padding: 40px; } }
              ::-webkit-scrollbar { width: 6px; }
              ::-webkit-scrollbar-thumb { background: #eee; border-radius: 10px; }
            </style>
          </head>
          <body><div class="wrap">${artifact.code}</div></body>
        </html>
      `;
    }
    return `<!DOCTYPE html><html><body style="background:#080808;color:#444;padding:40px;font-family:monospace;font-size:14px;line-height:1.6;">// CodeZero Logical Module Output:<br><br>${artifact.title} active.</body></html>`;
  };

  return (
    <div className="flex flex-col h-full bg-[#080808] md:border-l border-white/10 overflow-hidden">
      <header className="px-4 md:px-12 py-4 md:py-8 border-b border-white/5 shrink-0 bg-[#0A0A0A] flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex items-center gap-3 md:gap-8 overflow-hidden w-full sm:w-auto">
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-[#1062E6] flex items-center justify-center text-white shadow-[0_0_30px_rgba(16,98,230,0.3)] shrink-0 transition-transform hover:rotate-6">
             <ICONS.Code className="w-5 h-5 md:w-7 md:h-7" />
          </div>
          <div className="truncate flex-1">
            <h3 className="mono text-[10px] md:text-[11px] font-black uppercase tracking-[0.4em] mb-1 truncate text-white">{artifact.title}</h3>
            <div className="flex items-center gap-3">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="mono text-[8px] md:text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] truncate">Process: {artifact.language.toUpperCase()}</span>
            </div>
          </div>
          <button onClick={onClose} className="sm:hidden w-10 h-10 flex items-center justify-center text-white/40 hover:text-white transition-all transform hover:scale-110 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div className="flex items-center gap-3 md:gap-8 w-full sm:w-auto">
           <div className="flex flex-1 sm:flex-none p-1 bg-white/5 rounded-xl md:rounded-2xl border border-white/5 shadow-inner">
              <button onClick={() => setView('preview')} className={`flex-1 sm:px-8 py-2 md:py-3 mono text-[8px] md:text-[11px] font-black uppercase tracking-widest rounded-lg md:rounded-[14px] transition-all duration-500 ${view === 'preview' ? 'bg-[#1062E6] text-white shadow-lg' : 'text-white/20 hover:text-white/40'}`}>Visual</button>
              <button onClick={() => setView('code')} className={`flex-1 sm:px-8 py-2 md:py-3 mono text-[8px] md:text-[11px] font-black uppercase tracking-widest rounded-lg md:rounded-[14px] transition-all duration-500 ${view === 'code' ? 'bg-[#1062E6] text-white shadow-lg' : 'text-white/20 hover:text-white/40'}`}>Source</button>
           </div>
           
           <button onClick={handleCopy} className={`h-10 md:h-14 px-4 md:px-10 rounded-xl md:rounded-2xl mono text-[9px] md:text-[11px] font-black uppercase tracking-widest transition-all border shrink-0 ${copied ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'}`}>
             {copied ? 'Done' : 'Copy'}
           </button>

           <button onClick={onClose} className="hidden sm:flex w-10 h-10 md:w-14 md:h-14 items-center justify-center text-white/20 hover:text-white transition-all transform hover:scale-110 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
           </button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden relative flex bg-[#050505]">
        {view === 'preview' ? (
          <div className="flex-1 p-3 md:p-12 overflow-auto custom-scrollbar flex items-center justify-center">
             <div className="w-full h-full bg-white rounded-[32px] md:rounded-[48px] shadow-2xl overflow-hidden border border-white/5 animate-in zoom-in-95 duration-700">
                <iframe title="cz-preview" srcDoc={getIframeContent()} className="w-full h-full border-none" />
             </div>
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden font-mono text-[11px] md:text-[14px] animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="w-10 md:w-20 bg-[#0A0A0A] border-r border-white/5 flex flex-col items-center py-6 md:py-12 text-white/5 select-none">
                {artifact.code.split('\n').map((_, i) => <div key={i} className="h-5 md:h-7 flex items-center">{i + 1}</div>)}
             </div>
             <div className="flex-1 overflow-auto custom-scrollbar p-6 md:p-16 leading-relaxed">
                <pre className="text-white/70 whitespace-pre selection:bg-[#1062E6]/50">
                  {artifact.code}
                </pre>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtifactPanel;
