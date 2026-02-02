
import React from 'react';
import { ICONS } from '../constants';

interface QuickActionsProps {
  onActionClick: (text: string) => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onActionClick }) => {
  const actions = [
    { title: 'დაპროექტება', desc: 'არქიტექტურული გეგმა', icon: <ICONS.Code />, prompt: 'შექმენი თანამედროვე ვებ-პლატფორმის დიზაინის გეგმა' },
    { title: 'ანალიტიკა', desc: 'მონაცემთა სინთეზი', icon: <ICONS.Search />, prompt: 'გააანალიზე საქართველოს ტექ-ინდუსტრიის ტრენდები' },
    { title: 'ლოგიკა', desc: 'ალგორითმული კვლევა', icon: <ICONS.Cpu />, prompt: 'დამეხმარე რთული ალგორითმის ოპტიმიზაციაში' },
    { title: 'სტრატეგია', desc: 'ბიზნეს ხედვა', icon: <ICONS.Globe />, prompt: 'შეიმუშავე ინოვაციური სტარტაპ სტრატეგია' },
  ];

  return (
    <div className="flex flex-nowrap md:flex-wrap gap-3 md:gap-4 mt-2 overflow-x-auto pb-6 md:pb-0 px-2 md:px-0 custom-scrollbar snap-x snap-mandatory">
      {actions.map((action, i) => (
        <button 
          key={i} 
          onClick={() => onActionClick(action.prompt)}
          className="group flex flex-col items-start p-5 md:p-6 bg-white border border-[#E5E5E5]/50 rounded-[24px] md:rounded-[28px] hover:border-[#1062E6] hover:shadow-2xl transition-all duration-500 text-left w-[160px] md:w-[200px] shrink-0 hover:-translate-y-1 snap-start"
        >
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-[#F9F8F6] flex items-center justify-center text-[#ADADAD] group-hover:text-[#1062E6] transition-all mb-3 md:mb-4">
            {action.icon}
          </div>
          <h3 className="text-xs md:text-sm font-bold text-[#1D1D1D] mb-1">{action.title}</h3>
          <p className="text-[10px] md:text-[11px] text-[#ADADAD] leading-tight font-medium">{action.desc}</p>
        </button>
      ))}
    </div>
  );
};

export default QuickActions;
