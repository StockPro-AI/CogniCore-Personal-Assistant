
import React from 'react';
import { Space, ThinkingMode } from '../types';
import { MenuIcon } from './icons';

interface HeaderProps {
  activeSpace: Space;
  thinkingMode: ThinkingMode;
  onThinkingModeChange: (mode: ThinkingMode) => void;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeSpace, thinkingMode, onThinkingModeChange, onToggleSidebar }) => {
  const steps = [
    { id: 1, label: 'Upload', active: activeSpace === Space.Dashboard },
    { id: 2, label: 'Setup', active: activeSpace === Space.Notes },
    { id: 3, label: 'KI Analyse', active: activeSpace === Space.Web },
    { id: 4, label: 'Editor', active: activeSpace === Space.Media },
    { id: 5, label: 'Finale', active: activeSpace === Space.Tasks }
  ];

  return (
    <header className="flex-shrink-0 bg-black/20 backdrop-blur-md px-8 py-4 flex items-center justify-between border-b border-white/5 z-30">
      <div className="flex items-center gap-6">
        <button onClick={onToggleSidebar} className="text-gray-500 hover:text-white transition-colors">
          <MenuIcon className="h-5 w-5" />
        </button>
        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest hidden md:block">
          CogniCore <span className="text-gray-400">Personal Assistant v0.5.2</span>
        </span>
      </div>

      <div className="hidden lg:flex items-center gap-1">
        {steps.map((step, i) => (
          <React.Fragment key={step.id}>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold transition-all ${
              step.active ? 'bg-yellow-500 text-black' : 'text-gray-500 opacity-60'
            }`}>
              <span className={`w-4 h-4 rounded-full flex items-center justify-center border ${step.active ? 'border-black/20' : 'border-gray-500/30'}`}>{step.id}</span>
              {step.label}
            </div>
            {i < steps.length - 1 && <div className="w-4 h-[1px] bg-white/10" />}
          </React.Fragment>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="bg-white/5 p-1 rounded-full flex border border-white/5">
          <button
            onClick={() => onThinkingModeChange('standard')}
            className={`px-4 py-1.5 text-[10px] font-black rounded-full transition-all ${thinkingMode === 'standard' ? 'bg-white/10 text-white' : 'text-gray-500'}`}
          >
            STANDARD
          </button>
          <button
            onClick={() => onThinkingModeChange('deep')}
            className={`px-4 py-1.5 text-[10px] font-black rounded-full transition-all ${thinkingMode === 'deep' ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' : 'text-gray-500'}`}
          >
            DEEP
          </button>
        </div>
      </div>
    </header>
  );
};