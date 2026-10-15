'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getPresentation, savePresentation } from '@/lib/storage';
import { generateStandaloneHtml } from '@/lib/exportHtml';
import { Presentation } from '@/types/presentation';
import SlideRenderer, { getThemeClasses } from '@/components/SlideRenderer';
import PresentationControls from '@/components/PresentationControls';
import SlideOverviewGrid from '@/components/SlideOverviewGrid';
import SpeakerNotesDrawer from '@/components/SpeakerNotesDrawer';
import EditPresentationModal from '@/components/EditPresentationModal';
import confetti from 'canvas-confetti';
import {
  Loader2,
  ArrowLeft,
  Monitor,
  Edit3,
  Layers,
  Download,
  Sparkles,
  Palette,
} from 'lucide-react';
import Link from 'next/link';

function PresentationContent() {
  const router = useRouter();
  const params = useParams();
  const presentationId = typeof params?.id === 'string' ? params.id : Array.isArray(params?.id) ? params.id[0] : '';

  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isUiVisible, setIsUiVisible] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!presentationId) return;
      try {
        const data = await getPresentation(presentationId);
        if (data) {
          setPresentation(data);
          setCurrentSlideIndex(0);
        }
      } catch (err) {
        console.error('Failed to load presentation:', err);
      } finally {
        setLoading(false);
      }
    }
    setCurrentSlideIndex(0);
    loadData();
  }, [presentationId]);

  // Synchronizované schování kurzoru i spodního ovládacího doku po 4 sekundách nečinnosti
  useEffect(() => {
    let timer: NodeJS.Timeout;

    const handleMouseMove = () => {
      setIsUiVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => {
        setIsUiVisible(false);
      }, 4000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timer);
    };
  }, []);

  const totalSlides = presentation?.slides?.length || 0;

  const handleNext = useCallback(() => {
    setCurrentSlideIndex((prev) => {
      if (prev < totalSlides - 1) {
        const next = prev + 1;
        if (next === totalSlides - 1 && presentation?.slides[next]?.layout === 'conclusion') {
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
        }
        return next;
      }
      return prev;
    });
  }, [totalSlides, presentation]);

  const handlePrev = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  const handleExit = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setCurrentSlideIndex(0);
    router.push('/');
  }, [router]);

  // Keyboard navigation (PowerPoint style)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEditOpen) {
          // EditPresentationModal handles its own save on ESC
          return;
        }
        if (isOverviewOpen) {
          setIsOverviewOpen(false);
          return;
        }
        if (isNotesOpen) {
          setIsNotesOpen(false);
          return;
        }
        handleExit();
        return;
      }

      // Klávesa F pro celou obrazovku (Fullscreen)
      if (e.key === 'f' || e.key === 'F') {
        const target = e.target as HTMLElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
          return;
        }
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
        return;
      }

      if (e.key === 'e' || e.key === 'E') {
        // Ignorovat, pokud uživatel píše do inputu nebo textarey
        const target = e.target as HTMLElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
          return;
        }
        setIsEditOpen((prev) => !prev);
        return;
      }

      if (e.key === 'o' || e.key === 'O') {
        setIsOverviewOpen((prev) => !prev);
        return;
      }

      if (e.key === 's' || e.key === 'S') {
        setIsNotesOpen((prev) => !prev);
        return;
      }

      // Pokud je otevřený přehled nebo editace, neposouvat šipkami
      if (isOverviewOpen || isEditOpen) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'PageDown':
        case 'Enter':
          e.preventDefault();
          handleNext();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
        case 'Backspace':
          e.preventDefault();
          handlePrev();
          break;
        case 'Home':
          e.preventDefault();
          setCurrentSlideIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setCurrentSlideIndex(totalSlides - 1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, handleExit, isOverviewOpen, isNotesOpen, isEditOpen, totalSlides]);

  const handleExportHtml = () => {
    if (!presentation) return;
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

  if (loading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-zinc-950 text-white gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
        <p className="text-zinc-400 font-medium">Načítám prezentaci...</p>
      </div>
    );
  }

  if (!presentation || totalSlides === 0) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-zinc-950 text-white p-6 text-center space-y-4">
        <h1 className="text-3xl font-black">Prezentace nebyla nalezena</h1>
        <p className="text-zinc-400 max-w-md">
          Prezentace s tímto ID neexistuje nebo byla smazána.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Zpět na přehled
        </Link>
      </div>
    );
  }

  const currentSlide = presentation.slides[currentSlideIndex];
  const themeClasses = getThemeClasses(presentation.theme);
  const progressPercent = totalSlides > 1 ? (currentSlideIndex / (totalSlides - 1)) * 100 : 100;

  return (
    <>
      {/* ============================================================
          MOBILE VIEW (md:hidden): Presentation is disabled on phone.
          Comfortable mobile slide editor & management hub.
          ============================================================ */}
      <div className="md:hidden min-h-screen bg-zinc-950 text-white flex flex-col justify-between">
        {/* Mobile Top App Bar */}
        <header className="sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-xl border-b border-white/10 px-4 py-3 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Nástěnka</span>
          </Link>

          <span className="text-[11px] font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>Mobilní Editor</span>
          </span>
        </header>

        {/* Mobile Scrollable Main Content */}
        <main className="flex-1 p-4 pb-28 space-y-5">
          {/* Notice Card: Explains presentation is for PC, but phone is for editing */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-950/40 via-purple-900/20 to-zinc-900 border border-violet-500/30 shadow-xl space-y-3">
            <div className="w-11 h-11 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Monitor className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">
                Prezentování patří na PC & projektor
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed mt-1">
                Na telefonu nemá promítání smysl (slidy vyžadují širokoúhlý monitor). Zde na mobilu ale můžete prezentaci plně upravovat a připravit pro přednášku!
              </p>
            </div>

            <button
              onClick={() => setIsEditOpen(true)}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-violet-600/30 flex items-center justify-center gap-2 transition-all active:scale-98"
            >
              <Edit3 className="w-4 h-4" />
              <span>Otevřít editor prezentace</span>
            </button>
          </div>

          {/* Presentation Info Banner */}
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/10 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block">
              Téma & Název prezentace
            </span>
            <h1 className="text-base font-bold text-white leading-snug">
              {presentation.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10">
                <Layers className="w-3 h-3 text-violet-400" />
                <span>{totalSlides} slidů</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 capitalize">
                <Palette className="w-3 h-3 text-rose-400" />
                <span>{presentation.theme.replace('-', ' ')}</span>
              </span>
            </div>
          </div>

          {/* Mobile Slides List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Přehled a úprava slidů ({totalSlides})
              </h3>
              <span className="text-[11px] text-zinc-500">Klepněte pro editaci</span>
            </div>

            <div className="space-y-2.5">
              {presentation.slides.map((slide, idx) => (
                <div
                  key={slide.id || idx}
                  className="p-3.5 rounded-2xl bg-zinc-900/70 border border-white/10 space-y-2.5 hover:border-violet-500/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-md bg-white/10 text-white shrink-0">
                      Slide {idx + 1}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-black/40 text-violet-300 border border-white/5 truncate">
                      {slide.layout}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white line-clamp-1">{slide.title}</h4>
                    {slide.subtitle && (
                      <p className="text-xs text-zinc-400 line-clamp-1 italic mt-0.5">
                        {slide.subtitle}
                      </p>
                    )}
                  </div>

                  {slide.imageUrl && (
                    <div className="flex items-center gap-2 text-xs text-emerald-400 pt-1">
                      <img
                        src={slide.imageUrl}
                        alt=""
                        className="w-8 h-6 object-cover rounded border border-white/10 bg-black/40"
                      />
                      <span className="text-[11px] font-medium truncate">Obrázek přiložen</span>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setCurrentSlideIndex(idx);
                      setIsEditOpen(true);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-violet-300 flex items-center justify-center gap-1.5 transition-colors active:scale-98"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Upravit slide {idx + 1}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Mobile Sticky Bottom Floating Dock */}
        <div className="fixed bottom-0 left-0 right-0 p-3 bg-zinc-950/90 backdrop-blur-xl border-t border-white/10 flex items-center gap-2 z-20">
          <button
            onClick={() => setIsEditOpen(true)}
            className="flex-1 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-violet-600/30 transition-all active:scale-98"
          >
            <Edit3 className="w-4 h-4" />
            <span>Upravit celou prezentaci</span>
          </button>

          <button
            onClick={handleExportHtml}
            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 transition-colors"
            title="Stáhnout HTML do telefonu"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ============================================================
          DESKTOP VIEW (hidden md:block): 100% untouched for PC!
          Includes fullscreen slide renderer, floating HUD controls,
          keyboard navigation, and drawers.
          ============================================================ */}
      <main
        className={`hidden md:block relative w-screen h-screen overflow-hidden ${themeClasses.bg} ${
          !isUiVisible ? 'cursor-none' : 'cursor-default'
        }`}
      >
        {/* Top Progress Bar */}
        <div className="fixed top-0 left-0 right-0 h-1 z-40 bg-white/5">
          <div
            className={`h-full transition-all duration-300 ease-out ${themeClasses.accentBg}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Slide Container with Dramatic Morph Transition */}
        <div
          key={`${currentSlide.id}-${currentSlideIndex}`}
          className="w-full h-full flex items-center justify-center animate-slideTransition"
        >
          <SlideRenderer
            slide={currentSlide}
            theme={presentation.theme}
            index={currentSlideIndex}
            total={totalSlides}
          />
        </div>

        {/* Floating HUD Controls */}
        <PresentationControls
          currentSlide={currentSlideIndex}
          totalSlides={totalSlides}
          onNext={handleNext}
          onPrev={handlePrev}
          onToggleOverview={() => setIsOverviewOpen(true)}
          onToggleNotes={() => setIsNotesOpen((prev) => !prev)}
          onToggleEdit={() => setIsEditOpen(true)}
          onExit={handleExit}
          onExportHtml={handleExportHtml}
          isVisible={isUiVisible}
        />

        {/* Slide Overview Grid (Key O) */}
        <SlideOverviewGrid
          presentation={presentation}
          currentSlide={currentSlideIndex}
          isOpen={isOverviewOpen}
          onSelectSlide={(idx) => {
            setCurrentSlideIndex(idx);
            setIsOverviewOpen(false);
          }}
          onClose={() => setIsOverviewOpen(false)}
        />

        {/* Speaker Notes Drawer (Key S) */}
        <SpeakerNotesDrawer
          notes={currentSlide.speakerNotes}
          isOpen={isNotesOpen}
          slideNumber={currentSlideIndex + 1}
          onClose={() => setIsNotesOpen(false)}
        />
      </main>

      {/* Edit Presentation Modal (shared between mobile & desktop) */}
      <EditPresentationModal
        presentation={presentation}
        isOpen={isEditOpen}
        initialSlideIndex={currentSlideIndex}
        onClose={() => setIsEditOpen(false)}
        onSave={async (updated) => {
          setPresentation(updated);
          await savePresentation(updated);
        }}
      />
    </>
  );
}

export default function PresentationPlayerPage() {
  return (
    <Suspense
      fallback={
        <div className="w-screen h-screen flex flex-col items-center justify-center bg-zinc-950 text-white gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
          <p className="text-zinc-400 font-medium">Načítám...</p>
        </div>
      }
    >
      <PresentationContent />
    </Suspense>
  );
}
