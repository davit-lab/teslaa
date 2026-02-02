
import React from 'react';
import { ICONS } from '../constants';
import { ChatThread } from '../types';

interface SidebarProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ threads, activeThreadId, onSelectThread, onNewChat, onOpenSettings }) => {
  return (
    <aside className="w-[84px] h-full border-r border-white/5 flex flex-col items-center py-10 z-50 bg-[#080808]">
      {/* Brand Icon */}
      <div 
        onClick={onNewChat}
        className="w-12 h-12 bg-[#1062E6] rounded-[18px] flex items-center justify-center text-white cursor-pointer hover:scale-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(16,98,230,0.4)] mb-12 group"
      >
        <span className="mono font-black text-xs">C0</span>
      </div>

      <div className="flex flex-col gap-6 flex-1 items-center">
        <button 
          onClick={onNewChat}
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white/20 hover:text-white hover:bg-white/5 transition-all"
          title="New Synthesis"
        >
          <ICONS.Plus />
        </button>
        
        <div className="w-8 h-px bg-white/5"></div>

        <div className="flex flex-col gap-4 max-h-[50vh] overflow-y-auto px-2 custom-scrollbar">
          {threads.map(t => (
            <button
              key={t.id}
              onClick={() => onSelectThread(t.id)}
              className={`w-12 h-12 rounded-[18px] flex items-center justify-center transition-all relative group ${activeThreadId === t.id ? 'bg-[#1062E6] text-white shadow-xl' : 'bg-white/5 text-white/20 hover:bg-white/10 hover:text-white/60'}`}
              title={t.title}
            >
              <span className="mono text-[10px] font-bold">{t.title.slice(0, 1).toUpperCase()}</span>
              {activeThreadId === t.id && (
                <div className="absolute -right-2 w-1 h-4 bg-[#1062E6] rounded-full"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-6 items-center">
        <button 
          onClick={onOpenSettings}
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white/20 hover:text-white hover:bg-white/5 transition-all"
          title="Settings"
        >
          <ICONS.Settings />
        </button>
        <div className="w-12 h-12 rounded-full border border-white/10 p-0.5 overflow-hidden grayscale hover:grayscale-0 transition-all cursor-pointer">
           <ICONS.DefaultAvatar className="w-full h-full rounded-full" />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
