'use client';

import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Grid,
  MessageSquare,
  X,
  FileCode,
  Edit3,
} from 'lucide-react';

interface PresentationControlsProps {
  currentSlide: number;
  totalSlides: number;
  onNext: () => void;
  onPrev: () => void;
  onToggleOverview: () => void;
  onToggleNotes: () => void;
  onToggleEdit: () => void;
  onExit: () => void;
  onExportHtml: () => void;
}

export default function PresentationControls({
  currentSlide,
  totalSlides,
  onNext,
  onPrev,
  onToggleOverview,
  onToggleNotes,
  onToggleEdit,
  onExit,
  onExportHtml,
}: PresentationControlsProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let timer: NodeJS.Timeout;

    const handleMouseMove = () => {
      setIsVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => {
        setIsVisible(false);
      }, 3500);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timer);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full bg-slate-900/80 backdrop-blur-2xl border border-white/10 shadow-2xl text-white">
        <button
          onClick={onPrev}
          disabled={currentSlide === 0}
          className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          title="Předchozí slide (◀)"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <span className="px-3 text-xs sm:text-sm font-bold tabular-nums min-w-16 text-center text-white/80">
          {currentSlide + 1} / {totalSlides}
        </span>

        <button
          onClick={onNext}
          disabled={currentSlide >= totalSlides - 1}
          className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          title="Další slide (▶ / Mezerník)"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="w-[1px] h-5 bg-white/10 mx-1" />

        <button
          onClick={onToggleOverview}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
          title="Přehled slidů (O)"
        >
          <Grid className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          onClick={onToggleNotes}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
          title="Řečnické poznámky (S)"
        >
          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          onClick={onToggleEdit}
          className="p-2 rounded-full hover:bg-white/10 transition-colors text-violet-300 hover:text-white"
          title="Upravit prezentaci (E)"
        >
          <Edit3 className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          onClick={toggleFullscreen}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
          title="Celá obrazovka (F)"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
          ) : (
            <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </button>

        <button
          onClick={onExportHtml}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
          title="Stáhnout jako standalone HTML"
        >
          <FileCode className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <div className="w-[1px] h-5 bg-white/10 mx-1" />

        <button
          onClick={onExit}
          className="p-2 rounded-full hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
          title="Ukončit prezentaci (ESC)"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>
    </div>
  );
}
