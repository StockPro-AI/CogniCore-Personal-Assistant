
import React from 'react';

export const SettingsView: React.FC = () => {
  return (
    <div className="h-full w-full p-12 overflow-y-auto bg-black/20">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <div className="h-12 w-1.5 bg-yellow-500 rounded-full" />
          <div>
            <h1 className="text-3xl font-black text-white">System-Manager</h1>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Konfiguration & API Status</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-panel p-8 rounded-3xl">
            <h3 className="text-lg font-bold text-white mb-6">Modell-Status</h3>
            <div className="space-y-4">
              {[
                { label: 'Gemini 3 Pro', status: 'Bereit', color: 'text-green-500' },
                { label: 'Imagen 4.0', status: 'Bereit', color: 'text-green-500' },
                { label: 'Veo 3.1', status: 'Optimierung', color: 'text-yellow-500' }
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                  <span className="text-sm text-gray-300">{s.label}</span>
                  <span className={`text-[10px] font-black uppercase ${s.color}`}>{s.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-8 rounded-3xl">
            <h3 className="text-lg font-bold text-white mb-6">Präferenzen</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase mb-3">Antwort-Sprache</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
                  <option>Deutsch (Standard)</option>
                  <option>Englisch</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase mb-3">Kreativitäts-Level</label>
                <input type="range" className="w-full accent-yellow-500 h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 glass-panel p-8 rounded-3xl border-yellow-500/20">
          <h3 className="text-lg font-bold text-white mb-2">API Authentifizierung</h3>
          <p className="text-xs text-gray-500 mb-6">Die Verbindung zu den Google Cloud AI Services wird über die System-Umgebung verwaltet.</p>
          <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-gray-300">API Key aktiv (Environment)</span>
            </div>
            <span className="text-[10px] font-black text-yellow-500">GESCHÜTZT</span>
          </div>
        </div>
      </div>
    </div>
  );
};