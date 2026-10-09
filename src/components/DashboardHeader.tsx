'use client';

import React, { useState, useEffect } from 'react';
import {
  Flame,
  Plus,
  Settings,
  Database,
  Key,
  Upload,
} from 'lucide-react';
import { getSupabaseCredentials } from '@/lib/supabase';
import { getClientApiKey } from '@/lib/storage';

interface DashboardHeaderProps {
  onOpenNewModal: () => void;
  onOpenSettings: () => void;
  onImportJson: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function DashboardHeader({
  onOpenNewModal,
  onOpenSettings,
  onImportJson,
}: DashboardHeaderProps) {
  const [hasCloud, setHasCloud] = useState(false);
  const [hasClientKey, setHasClientKey] = useState(false);

  useEffect(() => {
    const supabaseCreds = getSupabaseCredentials();
    setHasCloud(!!supabaseCreds.url);
    setHasClientKey(!!getClientApiKey());
  }, []);

  return (
    <header className="border-b border-white/10 bg-zinc-950/70 backdrop-blur-xl sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-600 via-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-rose-600/25">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">FckPowerPoint</h1>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                HTML & CSS
              </span>
            </div>
            <p className="text-xs text-zinc-400">PowerPoint Killer poháněný Gemini API</p>
          </div>
        </div>

        {/* Status Indicators & Actions */}
        <div className="flex items-center gap-3">
          {/* Cloud Status Badge */}
          <button
            onClick={onOpenSettings}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              hasCloud
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                : 'bg-zinc-900 text-zinc-400 border-white/10 hover:border-white/20'
            }`}
            title={hasCloud ? 'Synchronizace aktivní přes Supabase' : 'Klikněte pro nastavení Cloudu'}
          >
            <Database className="w-3.5 h-3.5" />
            <span>{hasCloud ? 'Cloud Sync' : 'Lokální režim'}</span>
          </button>

          {/* API Key Status */}
          <button
            onClick={onOpenSettings}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              hasClientKey
                ? 'bg-violet-500/10 text-violet-300 border-violet-500/30 hover:bg-violet-500/20'
                : 'bg-zinc-900 text-zinc-400 border-white/10 hover:border-white/20'
            }`}
            title="Nastavení Gemini API klíče"
          >
            <Key className="w-3.5 h-3.5" />
            <span>{hasClientKey ? 'Vlastní API' : 'Výchozí API'}</span>
          </button>

          {/* Import JSON */}
          <label className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white cursor-pointer transition-colors" title="Importovat prezentaci z JSON">
            <Upload className="w-4 h-4" />
            <input type="file" accept=".json" onChange={onImportJson} className="hidden" />
          </label>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white transition-colors"
            title="Nastavení"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Primary CTA */}
          <button
            onClick={onOpenNewModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-rose-600 hover:opacity-90 text-white font-bold text-sm shadow-lg shadow-violet-600/25 transition-all transform hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            <span>Nová prezentace</span>
          </button>
        </div>
      </div>
    </header>
  );
}
