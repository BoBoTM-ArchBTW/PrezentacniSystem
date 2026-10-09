'use client';

import React, { useState, useEffect } from 'react';
import { Flame } from 'lucide-react';
import { getSupabaseCredentials } from '@/lib/supabase';

export default function DashboardHeader() {
  const [hasCloud, setHasCloud] = useState(false);

  useEffect(() => {
    const supabaseCreds = getSupabaseCredentials();
    setHasCloud(!!supabaseCreds.url);
  }, []);

  return (
    <header className="border-b border-white/10 bg-zinc-950/70 backdrop-blur-xl sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-600 via-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-rose-600/25">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">FckPowerPoint</h1>
        </div>

        {/* Cloud Status Badge */}
        <div>
          {hasCloud ? (
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 shadow-sm"
              title="Cloudová databáze Supabase je plně aktivní"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Cloud aktivní</span>
            </div>
          ) : (
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-400 border border-white/10"
              title="Používá se lokální úložiště IndexedDB"
            >
              <div className="w-2 h-2 rounded-full bg-zinc-400" />
              <span>Lokální úložiště</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
