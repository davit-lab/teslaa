
import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatThread, Message, Artifact } from '../types';
import { ICONS } from '../constants';

interface ChatWindowProps {
  thread: ChatThread;
  isGenerating?: boolean;
  onOpenArtifact: (art: Artifact) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ thread, isGenerating, onOpenArtifact }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thread.messages, isGenerating]);

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto flex flex-col h-full overflow-hidden">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 md:px-12 space-y-8 md:space-y-20 pb-20 md:pb-40 custom-scrollbar scroll-smooth pt-4 md:pt-12"
      >
        {thread.messages.map((msg) => (
          <div key={msg.id} className="fade-in">
            <div className="flex flex-col gap-3 md:gap-6">
              <div className="flex items-center justify-between border-b border-black/[0.03] pb-2 md:pb-4">
                 <div className="flex items-center gap-2 md:gap-3">
                    <span className={`text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.4em] ${msg.role === 'user' ? 'text-[#ADADAD]' : 'text-[#1062E6]'}`}>
                      {msg.role === 'user' ? 'Operator' : 'CodeZero Core'}
                    </span>
                    <div className="w-1 h-1 rounded-full bg-[#E5E5E5]"></div>
                    <span className="text-[8px] md:text-[10px] font-bold text-[#ADADAD]">{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                 </div>
              </div>

              {msg.content.trim() && (
                <div className={`prose prose-sm md:prose-base max-w-none ${msg.role === 'user' ? 'opacity-70' : ''}`}>
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              )}

              {msg.artifacts && msg.artifacts.length > 0 && (
                <div className="mt-1 md:mt-2 flex flex-wrap gap-2 md:gap-3">
                  {msg.artifacts.map((art) => (
                    <button 
                      key={art.id}
                      onClick={() => onOpenArtifact(art)}
                      className="group flex items-center gap-2 md:gap-3 px-3 md:px-6 py-1.5 md:py-3 bg-white border border-[#E5E5E5]/60 rounded-full hover:border-[#1062E6] hover:shadow-xl transition-all duration-500 text-left"
                    >
                      <ICONS.Code className="w-3 h-3 md:w-4 md:h-4 text-[#1062E6]" />
                      <span className="text-[7px] md:text-[10px] font-black uppercase tracking-widest text-[#1D1D1D] truncate max-w-[100px] md:max-w-none">{art.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isGenerating && (
          <div className="flex gap-2 items-center py-2 md:py-4">
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-[#1062E6] rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-[#1062E6] rounded-full animate-bounce [animation-delay:0.2s]"></div>
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-[#1062E6] rounded-full animate-bounce [animation-delay:0.4s]"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
