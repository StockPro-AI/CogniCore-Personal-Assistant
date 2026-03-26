import React from 'react';
import { Space, ProjectHistoryItem } from '../types';
import { LogoIcon, XIcon, NoteIcon, MediaIcon, WebIcon } from './icons';

interface SidebarProps {
  activeSpace: Space;
  setActiveSpace: (space: Space) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  history: ProjectHistoryItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ activeSpace, setActiveSpace, isOpen, setIsOpen, history }) => {
  const getIcon = (type: string) => {
    switch(type) {
      case 'Media': return <MediaIcon className="h-4 w-4" />;
      case 'Web': return <WebIcon className="h-4 w-4" />;
      default: return <NoteIcon className="h-4 w-4" />;
    }
  };

  return (
    <aside
      className={`w-72 flex-shrink-0 bg-black/60 border-r border-white/5 backdrop-blur-2xl p-6 flex flex-col transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] fixed lg:relative h-full z-40 ${
        isOpen ? 'translate-x-0 shadow-[0_0_50px_rgba(0,0,0,0.5)]' : '-translate-x-full lg:-ml-72'
      }`}
    >
      <div className="flex items-center justify-between mb-12">
        <div 
          className="flex items-center gap-3 cursor-pointer group" 
          onClick={() => setActiveSpace(Space.Dashboard)}
        >
          <div className="p-2.5 bg-yellow-500/10 rounded-xl border border-yellow-500/20 group-hover:border-yellow-500/50 transition-all duration-300">
            <LogoIcon className="h-6 w-6 text-yellow-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight text-white leading-none">StockPro<span className="text-yellow-500">AI</span></span>
            <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">Core Engine</span>
          </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-all">
          <XIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-10 no-scrollbar pr-2">
        {/* Project History Section */}
        <div>
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-[9px] uppercase tracking-[0.25em] font-black text-gray-500">Projekt-Verlauf</h2>
            <div className="h-1 flex-1 ml-4 bg-gradient-to-r from-white/10 to-transparent rounded-full" />
          </div>
          <div className="space-y-1">
            {history.length > 0 ? (
              history.map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveSpace(Space.Notes)}
                  className="flex items-center w-full px-3 py-3 text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all group relative overflow-hidden"
                >
                  <div className="mr-3 p-1.5 bg-white/5 rounded-lg opacity-40 group-hover:opacity-100 group-hover:text-yellow-500 transition-all">
                    {getIcon(item.type)}
                  </div>
                  <span className="truncate flex-1 text-left">{item.title}</span>
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-yellow-500 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
                </button>
              ))
            ) : (
              <div className="px-3 py-6 text-center border-2 border-dashed border-white/5 rounded-2xl">
                <p className="text-[10px] text-gray-600 font-bold uppercase tracking-wider">Keine Projekte</p>
              </div>
            )}
          </div>
        </div>

        {/* Categories Section */}
        <div>
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-[9px] uppercase tracking-[0.25em] font-black text-gray-500">Workspaces</h2>
            <div className="h-1 flex-1 ml-4 bg-gradient-to-r from-white/10 to-transparent rounded-full" />
          </div>
          <div className="grid grid-cols-1 gap-2">
            {[
              { id: Space.Notes, icon: <NoteIcon className="w-4 h-4"/>, label: 'Notizen & Chat' },
              { id: Space.Media, icon: <MediaIcon className="w-4 h-4"/>, label: 'Media Studio' },
              { id: Space.Web, icon: <WebIcon className="w-4 h-4"/>, label: 'Deep Search' }
            ].map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSpace(s.id)}
                className={`flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl border transition-all ${
                  activeSpace === s.id 
                  ? 'bg-yellow-500/10 border-yellow-500/40 text-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.1)]' 
                  : 'bg-white/[0.03] border-transparent text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className={`${activeSpace === s.id ? 'text-yellow-500' : 'text-gray-500'}`}>{s.icon}</div>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Settings Button */}
      <div className="pt-6 border-t border-white/5 mt-auto">
        <button
          onClick={() => setActiveSpace(Space.Settings)}
          className={`group flex items-center justify-center gap-3 w-full px-4 py-4 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all duration-500 ${
            activeSpace === Space.Settings 
            ? 'bg-yellow-500 text-black shadow-[0_10px_30px_rgba(234,179,8,0.4)]' 
            : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5 hover:border-yellow-500/20'
          }`}
        >
          <svg className={`w-4 h-4 transition-transform duration-500 group-hover:rotate-90 ${activeSpace === Space.Settings ? 'text-black' : 'text-yellow-500/50'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          System-Manager
        </button>
      </div>
    </aside>
  );
};