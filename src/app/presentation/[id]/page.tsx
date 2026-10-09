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
import { Loader2, ArrowLeft } from 'lucide-react';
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
    <main
      className={`relative w-screen h-screen overflow-hidden ${themeClasses.bg} ${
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

      {/* Edit Presentation Modal (Key E) */}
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
    </main>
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
