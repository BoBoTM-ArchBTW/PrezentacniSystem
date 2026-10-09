'use client';

import React from 'react';
import Link from 'next/link';
import { Presentation } from '@/types/presentation';
import {
  Play,
  FileCode,
  Download,
  Copy,
  Trash2,
  Layers,
  Sparkles,
  Sliders,
  Calendar,
} from 'lucide-react';
import { generateStandaloneHtml } from '@/lib/exportHtml';
import { exportToJson } from '@/lib/storage';

interface PresentationCardProps {
  presentation: Presentation;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function PresentationCard({
  presentation,
  onDuplicate,
  onDelete,
}: PresentationCardProps) {
  const firstSlide = presentation.slides[0];
  const totalSlides = presentation.slides.length;

  const handleDownloadHtml = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const html = generateStandaloneHtml(presentation);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${presentation.title.toLowerCase().replace(/[^a-z0-9]/gi, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    exportToJson(presentation);
  };

  const formattedDate = new Date(presentation.updatedAt).toLocaleDateString('cs-CZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="group bg-zinc-900/60 hover:bg-zinc-800/80 border border-white/10 hover:border-violet-500/40 rounded-3xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-violet-600/10 flex flex-col justify-between">
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                presentation.mode === 'fsd'
                  ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}
            >
              {presentation.mode === 'fsd' ? (
                <>
                  <Sparkles className="w-3 h-3" /> FSD
                </>
              ) : (
                <>
                  <Sliders className="w-3 h-3" /> Autopilot
                </>
              )}
            </span>

            <span className="text-[11px] font-semibold text-zinc-400 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/5 capitalize">
              {presentation.theme.replace('-', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs font-semibold text-zinc-400">
            <Layers className="w-3.5 h-3.5" />
            <span>{totalSlides} slidů</span>
          </div>
        </div>

        {/* Title & Preview */}
        <Link href={`/presentation/${presentation.id}`} className="block mb-2 group-hover:text-violet-300 transition-colors">
          <h2 className="text-xl font-bold text-white tracking-tight line-clamp-1 mb-1">
            {presentation.title}
          </h2>
          <p className="text-xs text-zinc-400 line-clamp-2">
            Téma: {presentation.topic}
          </p>
        </Link>

        {firstSlide?.subtitle && (
          <p className="text-xs text-zinc-500 italic line-clamp-1 mt-2">
            &ldquo;{firstSlide.subtitle}&rdquo;
          </p>
        )}
      </div>

      {/* Footer & Actions */}
      <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formattedDate}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleDownloadHtml}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white transition-colors"
            title="Stáhnout standalone HTML (offline prezentace)"
          >
            <FileCode className="w-4 h-4" />
          </button>

          <button
            onClick={handleExportJson}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white transition-colors"
            title="Exportovat JSON"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDuplicate(presentation.id)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white transition-colors"
            title="Duplikovat prezentaci"
          >
            <Copy className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              if (confirm(`Opravdu chcete smazat prezentaci "${presentation.title}"?`)) {
                onDelete(presentation.id);
              }
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors"
            title="Smazat prezentaci"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <Link
            href={`/presentation/${presentation.id}`}
            className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/30 transition-all flex items-center gap-1 text-xs font-bold"
            title="Spustit prezentaci"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Přehrát</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
