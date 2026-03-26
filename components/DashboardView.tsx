import React from 'react';
import { LogoIcon } from './icons';

interface DashboardViewProps {
  onStart: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onStart }) => {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-8 md:p-20 relative overflow-hidden bg-transparent">
      {/* Dynamic Background Glows */}
      <div className="absolute top-[20%] left-[20%] w-[400px] h-[400px] bg-yellow-500/5 rounded-full blur-[100px] animate-pulse-glow" />
      <div className="absolute bottom-[20%] right-[20%] w-[500px] h-[500px] bg-blue-500/[0.02] rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
      
      <div className="flex flex-col items-center text-center max-w-3xl relative z-10 animate-slide-up">
        {/* Logo Container */}
        <div className="relative mb-12 group">
          <div className="absolute inset-0 bg-yellow-500/20 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          <div className="relative w-28 h-28 p-7 bg-gradient-to-br from-gray-800 to-black rounded-[2.5rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center justify-center animate-float">
            <LogoIcon className="w-full h-full text-yellow-500" />
          </div>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white mb-4">
          StockPro<span className="golden-text">AI</span>
        </h1>
        <div className="flex items-center gap-4 mb-16 opacity-60">
          <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-yellow-500/50" />
          <p className="text-[10px] md:text-xs font-black text-gray-400 tracking-[0.6em] uppercase">
            Video Transformation Engine
          </p>
          <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-yellow-500/50" />
        </div>

        {/* Action Zone */}
        <div 
          onClick={onStart}
          className="w-full max-w-xl aspect-[16/9] glass-panel border-2 border-dashed border-white/10 rounded-[3rem] flex flex-col items-center justify-center group cursor-pointer hover:border-yellow-500/40 hover:bg-yellow-500/[0.01] transition-all duration-700 shadow-2xl relative overflow-hidden"
        >
          {/* Internal Glow on Hover */}
          <div className="absolute inset-0 bg-yellow-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          
          <div className="relative p-6 bg-white/5 rounded-3xl mb-6 group-hover:bg-yellow-500 group-hover:text-black group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-xl">
             <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
             </svg>
          </div>
          
          <h3 className="text-xl font-bold text-gray-200 mb-2 tracking-tight group-hover:text-white transition-colors">Dateien hier ablegen</h3>
          <p className="text-xs text-gray-500 font-medium mb-8">Unterstützt: JPG, PNG, MP4, PDF (Max 20MB)</p>
          
          <button className="px-8 py-3 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:bg-yellow-500 group-hover:text-black group-hover:border-yellow-500 transition-all duration-300">
            Klicken zum Auswählen
          </button>
        </div>

        {/* Footer Info */}
        <div className="mt-16 flex items-center gap-8 opacity-30 text-[9px] font-black uppercase tracking-widest text-gray-400">
          <span>Neural Engine Active</span>
          <div className="w-1 h-1 bg-yellow-500 rounded-full" />
          <span>Real-time Synthesis</span>
          <div className="w-1 h-1 bg-yellow-500 rounded-full" />
          <span>v0.5.2 Build 842</span>
        </div>
      </div>
    </div>
  );
};