'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Key,
  Database,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Copy,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import {
  getCustomSupabaseConfig,
  saveCustomSupabaseConfig,
  clearCustomSupabaseConfig,
  testSupabaseConnection,
} from '@/lib/supabase';
import { getClientApiKey, saveClientApiKey } from '@/lib/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsSaved?: () => void;
}

export default function SettingsModal({ isOpen, onClose, onSettingsSaved }: SettingsModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState('');
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey(getClientApiKey() || '');
      const config = getCustomSupabaseConfig();
      setSupabaseUrl(config.url || '');
      setSupabaseAnonKey(config.anonKey || '');
      setTestResult(null);
      setSavedSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    saveClientApiKey(apiKey);
    if (supabaseUrl && supabaseAnonKey) {
      saveCustomSupabaseConfig(supabaseUrl, supabaseAnonKey);
    } else {
      clearCustomSupabaseConfig();
    }
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onSettingsSaved?.();
      onClose();
    }, 800);
  };

  const handleTestSupabase = async () => {
    setTestingSupabase(true);
    setTestResult(null);
    try {
      const res = await testSupabaseConnection(supabaseUrl, supabaseAnonKey);
      setTestResult(res);
    } catch {
      setTestResult({ success: false, message: 'Spojení selhalo' });
    } finally {
      setTestingSupabase(false);
    }
  };

  const copySqlSchema = () => {
    const sql = `create table if not exists public.presentations (
  id text primary key,
  title text not null,
  topic text not null,
  mode text not null default 'fsd',
  theme text not null default 'modern-dark',
  slides jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists presentations_updated_at_idx on public.presentations (updated_at desc);

alter table public.presentations enable row level security;

create policy "Povolit verejny pristup pro cteni i zapis"
  on public.presentations
  for all
  using (true)
  with check (true);`;
    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-zinc-900 border border-white/10 rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Nastavení & Propojení</h2>
              <p className="text-xs text-zinc-400">Gemini API klíč a Cloud synchronizace přes Supabase</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gemini API Key */}
        <div className="space-y-3 bg-zinc-950/60 p-5 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              <Key className="w-4 h-4 text-violet-400" />
              Gemini API Klíč
            </label>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
            >
              Získat klíč zdarma <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 text-sm font-mono"
          />
          <p className="text-xs text-zinc-400 leading-relaxed">
            Pokud máte aplikaci nasazenou na Vercelu a nastavili jste <code className="text-violet-300">GEMINI_API_KEY</code> v Environment Variables, můžete toto pole nechat prázdné.
          </p>
        </div>

        {/* Supabase Cloud Sync */}
        <div className="space-y-4 bg-zinc-950/60 p-5 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              Supabase Databáze (Cloud synchronizace)
            </label>
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              Supabase Dashboard <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Díky Supabase budou všechny vytvořené prezentace dostupné a synchronizované kdekoliv (na mobilu, školním notebooku i domácím PC).
          </p>

          <div className="space-y-3">
            <div>
              <span className="text-xs font-semibold text-zinc-400 mb-1 block">Project URL:</span>
              <input
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full px-4 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 text-sm font-mono"
              />
            </div>
            <div>
              <span className="text-xs font-semibold text-zinc-400 mb-1 block">Anon / Public API Key:</span>
              <input
                type="password"
                value={supabaseAnonKey}
                onChange={(e) => setSupabaseAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                className="w-full px-4 py-2 rounded-xl bg-zinc-900 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 text-sm font-mono"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleTestSupabase}
              disabled={!supabaseUrl || !supabaseAnonKey || testingSupabase}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 text-xs font-semibold text-zinc-300 flex items-center gap-2 border border-white/10 transition-colors"
            >
              {testingSupabase ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
              Testovat spojení se Supabase
            </button>

            <button
              type="button"
              onClick={copySqlSchema}
              className="px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 border border-emerald-500/20 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedSql ? 'SQL zkopírováno!' : 'Kopírovat SQL tabulku'}
            </button>
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-xl text-xs flex items-start gap-2.5 border ${
                testResult.success
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
            >
              {testResult.success ? (
                <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-white transition-colors"
          >
            Zrušit
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold shadow-lg shadow-violet-600/30 transition-all flex items-center gap-2"
          >
            {savedSuccess ? (
              <>
                <CheckCircle className="w-4 h-4" /> Uloženo!
              </>
            ) : (
              'Uložit nastavení'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
