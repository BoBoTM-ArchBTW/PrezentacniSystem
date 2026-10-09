'use client';

import React from 'react';
import { Presentation } from '@/types/presentation';
import { X, Check } from 'lucide-react';

interface SlideOverviewGridProps {
  presentation: Presentation;
  currentSlide: number;
  isOpen: boolean;
  onSelectSlide: (index: number) => void;
  onClose: () => void;
}

export default function SlideOverviewGrid({
  presentation,
  currentSlide,
  isOpen,
  onSelectSlide,
  onClose,
}: SlideOverviewGridProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex flex-col p-6 sm:p-12 overflow-y-auto animate-modal-backdrop">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-white/10 max-w-7xl mx-auto w-full">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Přehled všech slidů</h2>
          <p className="text-sm text-zinc-400">Klikněte na slide pro okamžitý přechod, nebo stiskněte klávesu ESC / O pro návrat.</p>
        </div>
        <button
          onClick={onClose}
          className="p-2.5 rounded-full bg-white/5 hover:bg-white/15 text-white/80 hover:text-white transition-colors"
          title="Zavřít přehled"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 py-8 max-w-7xl mx-auto w-full">
        {presentation.slides.map((slide, idx) => {
          const isSelected = idx === currentSlide;
          return (
            <button
              key={slide.id}
              onClick={() => onSelectSlide(idx)}
              className={`group text-left p-5 rounded-2xl transition-all duration-200 border flex flex-col justify-between h-48 relative overflow-hidden ${
                isSelected
                  ? 'bg-violet-600/20 border-violet-500 shadow-[0_0_30px_rgba(139,92,246,0.3)] ring-2 ring-violet-500/50'
                  : 'bg-zinc-900/60 border-white/10 hover:border-white/30 hover:bg-zinc-800/60'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-xs font-black px-2.5 py-1 rounded bg-white/10 text-white/70">
                  {idx + 1}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 text-zinc-400">
                  {slide.layout}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white line-clamp-2 mb-1 group-hover:text-violet-300 transition-colors">
                  {slide.title}
                </h3>
                {slide.subtitle && (
                  <p className="text-xs text-zinc-400 line-clamp-1">{slide.subtitle}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-500 pt-2 border-t border-white/5">
                <span>{slide.bullets?.length ? `${slide.bullets.length} bodů` : slide.cards?.length ? `${slide.cards.length} karet` : 'Klíčový slide'}</span>
                {isSelected && (
                  <span className="flex items-center gap-1 text-violet-400 font-bold">
                    <Check className="w-3.5 h-3.5" /> Aktivní
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
