'use client';

import React from 'react';
import { X, MessageSquareQuote } from 'lucide-react';

interface SpeakerNotesDrawerProps {
  notes?: string;
  isOpen: boolean;
  slideNumber: number;
  onClose: () => void;
}

export default function SpeakerNotesDrawer({
  notes,
  isOpen,
  slideNumber,
  onClose,
}: SpeakerNotesDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/95 backdrop-blur-2xl border-t border-white/10 shadow-2xl p-6 sm:p-8 max-h-[40vh] overflow-y-auto animate-slideUp">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
          <div className="flex items-center gap-2 text-violet-400 font-bold text-sm tracking-wide uppercase">
            <MessageSquareQuote className="w-4 h-4" />
            Řečnické poznámky k prezentaci (Slide {slideNumber})
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
            title="Zavřít poznámky (S)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-zinc-200 text-base sm:text-lg leading-relaxed whitespace-pre-wrap">
          {notes || 'K tomuto slidu nejsou vytvořeny žádné konkrétní poznámky.'}
        </div>
      </div>
    </div>
  );
}
