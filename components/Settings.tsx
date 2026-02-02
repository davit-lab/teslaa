
import React, { useState } from 'react';
import { ICONS } from '../constants';
import { ModelType } from '../types';

interface SettingsProps {
  onClose: () => void;
  activeModel: ModelType;
  setActiveModel: (model: ModelType) => void;
}

const Settings: React.FC<SettingsProps> = ({ onClose, activeModel, setActiveModel }) => {
  const [activeTab, setActiveTab] = useState('general');

  const tabs = [
    { id: 'general', label: 'ანგარიში', icon: <ICONS.User /> },
    { id: 'ai', label: 'AI პარამეტრები', icon: <ICONS.Cpu /> },
    { id: 'display', label: 'ინტერფეისი', icon: <ICONS.Globe /> },
    { id: 'privacy', label: 'უსაფრთხოება', icon: <ICONS.Settings /> },
  ];

  const modelOptions: { id: ModelType; desc: string; speed: string; intelligence: string }[] = [
    { id: 'CodeZero Ultra', desc: 'ყველაზე ჭკვიანი და დაბალანსებული ძრავა.', speed: 'მაღალი', intelligence: 'ელიტური' },
    { id: 'CodeZero Fast', desc: 'მყისიერი პასუხები მარტივი და ყოველდღიური დავალებებისთვის.', speed: 'ულტრა', intelligence: 'სტანდარტული' },
    { id: 'CodeZero Research', desc: 'სიღრმისეული ძიება და აკადემიური კვლევის შესაძლებლობები.', speed: 'ზომიერი', intelligence: 'სიბრძნე' },
  ];

  return (
    <div className="flex flex-col h-full bg-[#F9F8F6] animate-in fade-in duration-500 overflow-hidden">
      <header className="px-6 md:px-10 py-6 md:py-8 border-b border-[#E5E5E5]/30 flex justify-between items-center shrink-0 bg-white md:bg-transparent">
        <div>
          <h2 className="text-xl md:text-3xl font-light text-[#1D1D1D] tracking-tight">პარამეტრები</h2>
          <p className="text-[10px] md:text-xs font-medium text-[#ADADAD] uppercase tracking-[0.2em] mt-1">CodeZero პერსონალური ძრავა</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-all border border-transparent hover:border-[#E5E5E5] text-[#8C8C8C] hover:text-[#1D1D1D]">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </header>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        {/* Responsive Navigation: Sidebar on desktop, horizontal scroll on mobile */}
        <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-[#E5E5E5]/30 p-2 md:p-6 shrink-0 overflow-x-auto md:overflow-y-auto">
          <nav className="flex md:flex-col gap-2 min-w-max md:min-w-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 md:gap-4 px-4 md:px-5 py-3 md:py-4 rounded-xl md:rounded-2xl text-[12px] md:text-[13px] font-semibold tracking-wide transition-all ${
                  activeTab === tab.id 
                    ? 'bg-[#1D1D1D] text-white shadow-xl md:translate-x-1' 
                    : 'text-[#8C8C8C] hover:bg-white hover:text-[#1D1D1D] hover:shadow-sm'
                }`}
              >
                <span className={`w-4 h-4 md:w-5 md:h-5 flex items-center justify-center ${activeTab === tab.id ? 'text-white' : 'opacity-60'}`}>
                  {tab.icon}
                </span>
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-6 md:p-16">
          <div className="max-w-xl mx-auto">
            {activeTab === 'general' && (
              <div className="space-y-8 md:space-y-12">
                <section className="text-center">
                  <div className="relative inline-block group">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-[30px] md:rounded-[40px] p-1 bg-gradient-to-tr from-[#1062E6] to-[#3C2A96] shadow-2xl transition-transform group-hover:scale-105 duration-500">
                      <ICONS.DefaultAvatar className="w-full h-full rounded-[26px] md:rounded-[36px]" />
                    </div>
                  </div>
                  <div className="mt-6">
                    <h3 className="text-lg md:text-xl font-bold">CodeZero მომხმარებელი</h3>
                    <p className="text-xs text-[#ADADAD]">აკადემიური ლიცენზია აქტიურია</p>
                  </div>
                </section>
                
                <section className="p-6 md:p-8 bg-white border border-[#E5E5E5] rounded-[24px] md:rounded-[32px] space-y-4 shadow-sm">
                   <h4 className="text-sm font-bold">პროფილის დეტალები</h4>
                   <div className="space-y-3">
                      <div className="flex justify-between text-xs md:text-sm">
                         <span className="text-[#ADADAD]">ID:</span>
                         <span className="font-mono font-bold">CZ-849-ALPHA</span>
                      </div>
                      <div className="flex justify-between text-xs md:text-sm">
                         <span className="text-[#ADADAD]">რეგიონი:</span>
                         <span className="font-bold">საქართველო (თბილისი)</span>
                      </div>
                   </div>
                </section>
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-6 md:space-y-8">
                 <div className="p-5 md:p-8 bg-white border border-[#E5E5E5] rounded-[24px] md:rounded-[32px] space-y-6 md:space-y-8 shadow-sm">
                   <div className="space-y-4">
                     <label className="text-xs md:text-sm font-bold tracking-tight">აირჩიეთ ძრავა</label>
                     <div className="grid grid-cols-1 gap-3 md:gap-4">
                        {modelOptions.map((m) => (
                          <button 
                            key={m.id} 
                            onClick={() => setActiveModel(m.id)}
                            className={`w-full flex flex-col items-start p-4 md:p-6 rounded-[20px] md:rounded-3xl border-2 transition-all duration-300 ${activeModel === m.id ? 'border-[#1062E6] bg-blue-50/20 shadow-lg' : 'border-transparent bg-[#F9F8F6] hover:bg-[#F0EDE9]'}`}
                          >
                            <div className="w-full flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-2">
                               <span className="text-sm md:text-[15px] font-bold">{m.id}</span>
                               <div className="flex gap-2">
                                  <span className={`text-[8px] md:text-[9px] font-bold px-2 py-1 rounded-md ${m.speed === 'ულტრა' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>სიჩქარე: {m.speed}</span>
                                  <span className={`text-[8px] md:text-[9px] font-bold px-2 py-1 rounded-md ${m.intelligence === 'ელიტური' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>ინტელექტი: {m.intelligence}</span>
                               </div>
                            </div>
                            <p className="text-[10px] md:text-xs text-[#8C8C8C] leading-relaxed">{m.desc}</p>
                          </button>
                        ))}
                     </div>
                   </div>
                 </div>
              </div>
            )}
            
            {(activeTab === 'display' || activeTab === 'privacy') && (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                 <div className="w-16 h-16 bg-[#F2F2F2] rounded-3xl flex items-center justify-center text-[#ADADAD]">
                    <ICONS.Settings className="w-8 h-8 opacity-20" />
                 </div>
                 <h3 className="text-sm font-bold text-[#ADADAD]">მოდული მალე დაემატება</h3>
                 <p className="text-xs text-[#ADADAD]/60 max-w-[200px]">ამ სექციის პარამეტრები დამუშავების პროცესშია.</p>
              </div>
            )}
          </div>
        </main>
      </div>

      <footer className="px-6 md:px-10 py-4 md:py-6 border-t border-[#E5E5E5]/30 flex justify-end shrink-0 bg-white md:bg-white/80 backdrop-blur-sm">
        <button onClick={onClose} className="w-full md:w-auto px-10 py-3.5 text-sm font-bold bg-[#1D1D1D] text-white rounded-[16px] md:rounded-[18px] shadow-2xl hover:bg-black transition-all">დასრულება</button>
      </footer>
    </div>
  );
};

export default Settings;
