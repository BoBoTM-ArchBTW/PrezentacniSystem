'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Sparkles,
  Save,
  Loader2,
  Trash2,
  Plus,
  Image as ImageIcon,
  Check,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import {
  Presentation,
  SlideContent,
  SlideLayout,
} from '@/types/presentation';
import { getClientApiKey } from '@/lib/storage';

interface EditPresentationModalProps {
  presentation: Presentation;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: Presentation) => Promise<void>;
  initialSlideIndex?: number;
}

const LAYOUT_OPTIONS: { id: SlideLayout; label: string }[] = [
  { id: 'hero', label: 'Titulní (Hero)' },
  { id: 'split-image', label: 'Text + Obrázek (Split-image)' },
  { id: 'cards-grid', label: 'Mřížka karet' },
  { id: 'big-stat', label: 'Velká statistika' },
  { id: 'comparison', label: 'Srovnání (2 sloupce)' },
  { id: 'timeline', label: 'Časová osa / Milníky' },
  { id: 'quote', label: 'Citát' },
  { id: 'bullet-list', label: 'Odrážkový seznam' },
  { id: 'conclusion', label: 'Závěr & Shrnutí' },
];

export default function EditPresentationModal({
  presentation,
  isOpen,
  onClose,
  onSave,
  initialSlideIndex = 0,
}: EditPresentationModalProps) {
  const [title, setTitle] = useState(presentation.title);
  const [slides, setSlides] = useState<SlideContent[]>(presentation.slides || []);
  const [activeIdx, setActiveIdx] = useState(initialSlideIndex);

  const [aiInstruction, setAiInstruction] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuccess, setAiSuccess] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setTitle(presentation.title);
    setSlides(presentation.slides || []);
    setActiveIdx(Math.min(initialSlideIndex, (presentation.slides || []).length - 1));
  }, [presentation, initialSlideIndex, isOpen]);

  const currentSlide = slides[activeIdx] || slides[0];

  const handleUpdateSlideField = (field: keyof SlideContent, value: any) => {
    setSlides((prev) => {
      const copy = [...prev];
      copy[activeIdx] = { ...copy[activeIdx], [field]: value };
      return copy;
    });
  };

  const handleUpdateBullet = (bulletIdx: number, val: string) => {
    const bullets = [...(currentSlide.bullets || [])];
    bullets[bulletIdx] = val;
    handleUpdateSlideField('bullets', bullets);
  };

  const handleAddBullet = () => {
    const bullets = [...(currentSlide.bullets || []), 'Nový bod prezentace'];
    handleUpdateSlideField('bullets', bullets);
  };

  const handleRemoveBullet = (bulletIdx: number) => {
    const bullets = (currentSlide.bullets || []).filter((_, i) => i !== bulletIdx);
    handleUpdateSlideField('bullets', bullets);
  };

  const handleAiEditSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInstruction.trim()) return;

    setIsAiLoading(true);
    setAiError(null);
    setAiSuccess(false);

    try {
      const apiKey = getClientApiKey();
      const res = await fetch('/api/edit-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slide: currentSlide,
          instruction: aiInstruction.trim(),
          topic: presentation.topic || presentation.title,
          apiKey: apiKey || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Úprava slidu pomocí AI selhala.');
      }

      if (data.slide) {
        setSlides((prev) => {
          const copy = [...prev];
          copy[activeIdx] = data.slide;
          return copy;
        });
        setAiInstruction('');
        setAiSuccess(true);
        setTimeout(() => setAiSuccess(false), 3500);
      }
    } catch (err: any) {
      setAiError(err.message || 'Chyba při komunikaci s AI.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSaveAll = useCallback(async () => {
    setIsSaving(true);
    try {
      const updatedPresentation: Presentation = {
        ...presentation,
        title: title.trim() || presentation.title,
        slides,
        updatedAt: Date.now(),
      };
      await onSave(updatedPresentation);
      onClose();
    } catch (err) {
      console.error('Failed to save presentation:', err);
    } finally {
      setIsSaving(false);
    }
  }, [presentation, title, slides, onSave, onClose]);

  // Automatické uložení a zavření při stisku ESC
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleSaveAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, handleSaveAll]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/80 backdrop-blur-xl animate-modal-backdrop">
      <div className="bg-zinc-900 border border-white/15 rounded-2xl sm:rounded-3xl max-w-4xl w-full p-4 sm:p-7 max-h-[96vh] sm:max-h-[92vh] flex flex-col shadow-2xl shadow-violet-950/40 animate-modal-content space-y-4 sm:space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-white/10 shrink-0">
          <div className="space-y-1 flex-1 mr-3 sm:mr-4 min-w-0">
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-violet-400">
              Úprava prezentace
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-lg sm:text-2xl font-black text-white bg-transparent border-b border-transparent hover:border-white/20 focus:border-violet-500 focus:outline-none transition-colors truncate"
              placeholder="Název celé prezentace"
              title="Klikněte pro přejmenování prezentace"
            />
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Slide Tabs / Selector */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-2 shrink-0 border-b border-white/10 scrollbar-thin touch-pan-x">
          {slides.map((s, idx) => (
            <button
              key={s.id || idx}
              onClick={() => {
                setActiveIdx(idx);
                setAiError(null);
                setAiSuccess(false);
              }}
              className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 sm:gap-2 shrink-0 ${
                activeIdx === idx
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30 ring-1 ring-violet-400'
                  : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="opacity-60">{idx + 1}.</span>
              <span className="max-w-[90px] sm:max-w-[120px] truncate">{s.title || `Slide ${idx + 1}`}</span>
              <span className="text-[10px] uppercase font-mono opacity-50 px-1 py-0.5 rounded bg-black/30">
                {s.layout}
              </span>
            </button>
          ))}
        </div>

        {/* Main Content Area (Scrollable) */}
        <div className="overflow-y-auto space-y-5 sm:space-y-6 pr-0 sm:pr-1 flex-1">
          {/* 1. MAGIC AI SLIDE ASSISTANT */}
          <div className="p-3.5 sm:p-5 rounded-2xl bg-gradient-to-br from-violet-950/40 via-purple-900/20 to-zinc-900 border border-violet-500/30 shadow-lg space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs sm:text-sm font-bold text-violet-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-400 shrink-0 animate-spin" style={{ animationDuration: '6s' }} />
                <span>Napsat pokyn pro AI k úpravě tohoto slidu ({activeIdx + 1})</span>
              </label>
              {aiSuccess && (
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1 animate-fadeIn shrink-0">
                  <Check className="w-3.5 h-3.5" /> Upraveno!
                </span>
              )}
            </div>

            <form onSubmit={handleAiEditSlide} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiInstruction}
                onChange={(e) => setAiInstruction(e.target.value)}
                placeholder="Např. 'Zkrať odrážky na max 8 slov a doplň rok 2007', 'Změň layout na timeline'..."
                disabled={isAiLoading}
                className="flex-1 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-black/40 border border-white/15 text-base sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
              />
              <button
                type="submit"
                disabled={isAiLoading || !aiInstruction.trim()}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shrink-0 shadow-lg shadow-violet-600/30 active:scale-98"
              >
                {isAiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Upravuji...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Upravit pomocí AI</span>
                  </>
                )}
              </button>
            </form>

            {aiError && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-300 flex items-start gap-2.5 mt-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="whitespace-pre-line leading-relaxed">{aiError}</div>
              </div>
            )}
          </div>

          {/* 2. MANUAL EDIT FORM */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400">
              Přímá manuální editace slidu
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">Nadpis slidu</label>
                <input
                  type="text"
                  value={currentSlide.title || ''}
                  onChange={(e) => handleUpdateSlideField('title', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-base sm:text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">Rozvržení (Layout)</label>
                <select
                  value={currentSlide.layout}
                  onChange={(e) => handleUpdateSlideField('layout', e.target.value as SlideLayout)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-800 border border-white/10 text-white text-base sm:text-sm focus:border-violet-500 focus:outline-none"
                >
                  {LAYOUT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300">Podtitul slidu</label>
              <input
                type="text"
                value={currentSlide.subtitle || ''}
                onChange={(e) => handleUpdateSlideField('subtitle', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-base sm:text-sm focus:border-violet-500 focus:outline-none"
                placeholder="Stručný podtitul doplňující nadpis"
              />
            </div>

            {/* Bullets editor (if applicable) */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                  Odrážky slidu (Bullets)
                  <span className="text-[10px] text-zinc-500 font-normal">
                    (pro tučné zvýraznění použijte **klíčové slovo:**)
                  </span>
                </label>
                <button
                  type="button"
                  onClick={handleAddBullet}
                  className="text-xs text-violet-400 hover:text-violet-300 font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Přidat odrážku
                </button>
              </div>

              <div className="space-y-2">
                {(currentSlide.bullets || []).map((bullet, bIdx) => (
                  <div key={bIdx} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-violet-400 shrink-0 ml-1" />
                    <input
                      type="text"
                      value={bullet}
                      onChange={(e) => handleUpdateBullet(bIdx, e.target.value)}
                      className="flex-1 min-w-0 px-3 sm:px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-base sm:text-sm focus:border-violet-500 focus:outline-none"
                      placeholder={`Odrážka ${bIdx + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveBullet(bIdx)}
                      className="p-2 rounded-xl hover:bg-red-500/20 text-zinc-500 hover:text-red-400 transition-colors shrink-0"
                      title="Smazat odrážku"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Image section if split-image */}
            {currentSlide.layout === 'split-image' && (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <span className="text-xs font-bold text-zinc-300 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-violet-400" />
                  Nastavení obrázku (Split-image)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] text-zinc-400 font-medium">URL obrázku</label>
                    <input
                      type="text"
                      value={currentSlide.imageUrl || ''}
                      onChange={(e) => handleUpdateSlideField('imageUrl', e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-white text-base sm:text-xs focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-zinc-400 font-medium">Popisek obrázku</label>
                    <input
                      type="text"
                      value={currentSlide.imageCaption || ''}
                      onChange={(e) => handleUpdateSlideField('imageCaption', e.target.value)}
                      placeholder="Popisek fotografie"
                      className="w-full px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-white text-base sm:text-xs focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                </div>

                {currentSlide.imageUrl && (
                  <div className="w-24 h-24 rounded-xl overflow-hidden border border-white/15 mt-2">
                    <img
                      src={currentSlide.imageUrl}
                      alt={currentSlide.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Speaker Notes */}
            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-bold text-zinc-300">
                Řečnické poznámky (Speaker Notes)
              </label>
              <textarea
                rows={3}
                value={currentSlide.speakerNotes || ''}
                onChange={(e) => handleUpdateSlideField('speakerNotes', e.target.value)}
                placeholder="Co má řečník na tomto slidu říkat..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-base sm:text-sm focus:border-violet-500 focus:outline-none leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white font-bold text-sm transition-colors text-center"
          >
            Zrušit
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-600/30 active:scale-98"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Ukládám změny...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Uložit změny</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
