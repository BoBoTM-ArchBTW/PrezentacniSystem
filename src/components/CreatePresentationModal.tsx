'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  Sparkles,
  Sliders,
  Layers,
  Palette,
  Upload,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Plus,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  ListFilter,
  FileText,
  BookOpen,
} from 'lucide-react';
import {
  CreationMode,
  PresentationTheme,
  TextDensity,
  AutopilotSlideInput,
  SlideLayout,
  Presentation,
} from '@/types/presentation';
import { savePresentation, getClientApiKey } from '@/lib/storage';

interface CreatePresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPresentationCreated: (presentation: Presentation) => void;
}

const THEMES: { id: PresentationTheme; name: string; desc: string; colors: string }[] = [
  {
    id: 'modern-dark',
    name: 'Modern Dark',
    desc: 'Temný antracit & fialové akcenty',
    colors: 'from-violet-600 to-indigo-600',
  },
  {
    id: 'midnight-cyber',
    name: 'Midnight Cyber',
    desc: 'Neonová modrá & high-tech estetika',
    colors: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'minimal-light',
    name: 'Minimal Light',
    desc: 'Čistý světlý styl & teplý oranžový akcent',
    colors: 'from-amber-500 to-orange-500',
  },
  {
    id: 'academic-serif',
    name: 'Academic Serif',
    desc: 'Univerzitní elegance & zlatavé tóny',
    colors: 'from-amber-400 to-yellow-600',
  },
  {
    id: 'emerald-tech',
    name: 'Emerald Tech',
    desc: 'Smaragdově zelená & moderní gradienty',
    colors: 'from-emerald-500 to-teal-600',
  },
];

const LAYOUT_OPTIONS: { id: SlideLayout; label: string }[] = [
  { id: 'hero', label: 'Titulní (Hero)' },
  { id: 'split-image', label: 'Text + Obrázek' },
  { id: 'cards-grid', label: 'Mřížka karet' },
  { id: 'big-stat', label: 'Velké číslo / Statistika' },
  { id: 'comparison', label: 'Porovnání (2 sloupce)' },
  { id: 'timeline', label: 'Časová osa / Kroky' },
  { id: 'quote', label: 'Citát' },
  { id: 'bullet-list', label: 'Odrážkový seznam' },
  { id: 'conclusion', label: 'Závěr & Q&A' },
];

export default function CreatePresentationModal({
  isOpen,
  onClose,
  onPresentationCreated,
}: CreatePresentationModalProps) {
  const router = useRouter();

  const [mode, setMode] = useState<CreationMode>('fsd');
  const [topic, setTopic] = useState('');
  const [slideCount, setSlideCount] = useState<number>(6);
  const [theme, setTheme] = useState<PresentationTheme>('modern-dark');
  const [textDensity, setTextDensity] = useState<TextDensity>('concise');
  const [context, setContext] = useState('');

  // Autopilot specific state
  const [autopilotSlides, setAutopilotSlides] = useState<AutopilotSlideInput[]>([
    { title: 'Úvod a kontext', notes: 'Představení tématu, proč je to důležité a co se dozvíme' },
    { title: 'Hlavní výzvy a problémy', notes: 'Současný stav, hlavní překážky a data' },
    { title: 'Inovativní řešení', notes: 'Jak k tomu přistoupit moderně, praktické ukázky' },
    { title: 'Klíčové metriky', notes: 'Statistiky a konkrétní dopady v praxi' },
    { title: 'Budoucí vývoj', notes: 'Co nás čeká v příštích 3-5 letech' },
    { title: 'Závěr a shrnutí', notes: '3 nejdůležitější myšlenky na odnesení a prostor pro dotazy' },
  ]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>('Inicializace...');

  // Změna počtu slidů v Autopilot režimu
  const handleSlideCountChange = (newCount: number) => {
    setSlideCount(newCount);
    if (mode === 'autopilot') {
      const current = [...autopilotSlides];
      if (newCount > current.length) {
        for (let i = current.length; i < newCount; i++) {
          current.push({
            title: `Slide ${i + 1}`,
            notes: '',
          });
        }
      } else {
        current.length = newCount;
      }
      setAutopilotSlides(current);
    }
  };

  const handleUpdateAutopilotSlide = (
    index: number,
    field: keyof AutopilotSlideInput,
    value: any
  ) => {
    const updated = [...autopilotSlides];
    updated[index] = { ...updated[index], [field]: value };
    setAutopilotSlides(updated);
  };

  const handleImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      handleUpdateAutopilotSlide(index, 'imageUrl', result);
      handleUpdateAutopilotSlide(index, 'layout', 'split-image');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (index: number) => {
    handleUpdateAutopilotSlide(index, 'imageUrl', undefined);
  };

  // Zavření okna klávesou ESC
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isGenerating) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isGenerating, onClose]);

  const playSuccessChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.6);
    } catch {
      // AudioContext nepovolen prohlížečem
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setErrorMsg('Zadejte prosím téma prezentace.');
      return;
    }

    // Požádat o povolení k notifikacím na pozadí, pokud ještě nebylo uděleno
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    setIsGenerating(true);
    setErrorMsg(null);
    setLoadingStep('Kontaktuji Gemini 3.8 Flash...');

    try {
      const clientKey = getClientApiKey();

      setLoadingStep('Gemini analyzuje téma a strukturu slidů...');
      setTimeout(() => setLoadingStep('Aplikuji moderní rozvržení, karty a odrážky...'), 2000);
      setTimeout(() => setLoadingStep('Generuji řečnické poznámky a ladím styl...'), 4500);

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          topic: topic.trim(),
          slideCount,
          theme,
          textDensity,
          context: mode === 'fsd' ? context.trim() : undefined,
          slidesInput: mode === 'autopilot' ? autopilotSlides : undefined,
          apiKey: clientKey || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Generování prezentace selhalo.');
        setIsGenerating(false);
        return;
      }

      setLoadingStep('Ukládám prezentaci...');
      await savePresentation(data);

      // Zvukový tón dokončení
      playSuccessChime();

      // Systémové oznámení (pokud má uživatel tab na pozadí)
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('Prezentace je hotová! 🎉', {
            body: `Prezentace "${data.title || topic}" byla úspěšně vygenerována.`,
            icon: '/favicon.ico',
          });
        } catch (e) {
          console.warn('Chyba při zobrazení systémové notifikace:', e);
        }
      }

      onPresentationCreated(data);
      onClose();
      router.push(`/presentation/${data.id}`);
    } catch (err: any) {
      console.warn('Chyba při volání API:', err);
      setErrorMsg(err.message || 'Nastala neočekávaná chyba při komunikaci.');
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-xl animate-modal-backdrop">
      <div
        className={`bg-zinc-900 border border-white/15 rounded-3xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto shadow-2xl shadow-violet-950/40 animate-modal-content transition-all duration-300 ease-out space-y-6 ${
          mode === 'autopilot' ? 'max-w-6xl' : 'max-w-2xl'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-rose-400" />
              Nová FckPowerPoint Prezentace
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Vyberte režim tvorby a nechte Gemini vytvořit dokonalý vizuální zážitek
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isGenerating}
            className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors disabled:opacity-30"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <p className="font-bold text-red-200">Chyba při tvorbě prezentace</p>
              <div className="text-xs text-red-300/90 leading-relaxed whitespace-pre-line">
                {errorMsg}
              </div>
            </div>
          </div>
        )}

        {isGenerating ? (
          <div className="py-16 flex flex-col items-center justify-center space-y-5 text-center">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin" />
              <Sparkles className="w-8 h-8 text-violet-400 absolute inset-0 m-auto animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Tvořím vaši prezentaci</h3>
              <p className="text-sm text-violet-300 font-medium animate-pulse">{loadingStep}</p>
            </div>
            <p className="text-xs text-zinc-500 max-w-sm">
              Skládáme HTML šablony, barvy, animace a texty do jednoho uceleného balíčku...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div
              className={`grid gap-6 items-start transition-all duration-300 ${
                mode === 'autopilot' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {/* LEVÝ SLOUPEC: Hlavní konfigurace */}
              <div className="space-y-6">
                {/* Mode Switcher */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                    Zvolte režim tvorby:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setMode('fsd')}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        mode === 'fsd'
                          ? 'bg-violet-600/15 border-violet-500 ring-2 ring-violet-500/30'
                          : 'bg-zinc-950/60 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 text-violet-400 font-bold text-base">
                        <Sparkles className="w-5 h-5" />
                        <span>FSD (Full Self-(D)Prezentace)</span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Zadáte jen téma a volitelný kontext. Gemini samo vymyslí celou strukturu, texty i šablony.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMode('autopilot')}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        mode === 'autopilot'
                          ? 'bg-emerald-600/15 border-emerald-500 ring-2 ring-emerald-500/30'
                          : 'bg-zinc-950/60 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 text-emerald-400 font-bold text-base">
                        <Sliders className="w-5 h-5" />
                        <span>Autopilot (Podrobný plán)</span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Zadáte téma a přesně určíte, co má být na každém slidu. Možnost nahrát vlastní obrázky.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Topic Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
                    Téma prezentace:
                  </label>
                  <input
                    type="text"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="např. Kvantové počítače v praxi, Historie Formule 1, Vliv sociálních sítí..."
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 text-sm font-medium"
                  />
                </div>

                {/* Slide Count & Theme Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-zinc-950/40 p-4 rounded-2xl border border-white/5">
                  {/* Slide Count Control */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-violet-400" /> Počet slidů
                      </label>
                      <span className="text-xs font-black px-3 py-1 rounded-full bg-gradient-to-r from-violet-500/20 to-rose-500/20 border border-violet-500/30 text-violet-300 shadow-sm flex items-center gap-1.5">
                        {slideCount === 3 && '⚡ 3 slidy (Blesková)'}
                        {slideCount > 3 && slideCount < 6 && `⏱️ ${slideCount} slidů (Stručná)`}
                        {slideCount === 6 && '⭐ 6 slidů (Doporučeno)'}
                        {slideCount > 6 && slideCount < 10 && `📊 ${slideCount} slidů (Detailní)`}
                        {slideCount >= 10 && `📚 ${slideCount} slidů (Komplexní)`}
                      </span>
                    </div>

                    {/* Stepper + Slider Track */}
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSlideCountChange(Math.max(3, slideCount - 1))}
                        disabled={slideCount <= 3}
                        className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 border border-white/10 flex items-center justify-center text-sm font-bold text-white transition-all active:scale-95"
                        title="Méně slidů"
                      >
                        -
                      </button>

                      <div className="relative flex-1 flex items-center">
                        <input
                          type="range"
                          min={3}
                          max={12}
                          value={slideCount}
                          onChange={(e) => handleSlideCountChange(Number(e.target.value))}
                          className="custom-slider"
                          style={{
                            background: `linear-gradient(to right, #9333ea 0%, #ec4899 ${((slideCount - 3) / 9) * 100}%, rgba(255,255,255,0.1) ${((slideCount - 3) / 9) * 100}%, rgba(255,255,255,0.1) 100%)`,
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSlideCountChange(Math.min(12, slideCount + 1))}
                        disabled={slideCount >= 12}
                        className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 border border-white/10 flex items-center justify-center text-sm font-bold text-white transition-all active:scale-95"
                        title="Více slidů"
                      >
                        +
                      </button>
                    </div>

                    {/* Quick Selection Pills */}
                    <div className="grid grid-cols-6 gap-1.5 pt-1">
                      {[3, 5, 6, 8, 10, 12].map((num) => {
                        const isSelected = slideCount === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => handleSlideCountChange(num)}
                            className={`py-1.5 px-1 rounded-xl text-xs font-bold transition-all text-center border ${
                              isSelected
                                ? 'bg-violet-600 text-white border-violet-400 shadow-md shadow-violet-600/40 scale-105'
                                : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border-white/5'
                            }`}
                          >
                            {num === 6 ? '6 ⭐' : num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Theme Picker */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5" /> Vizuální styl
                    </label>
                    <select
                      value={theme}
                      onChange={(e) => setTheme(e.target.value as PresentationTheme)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-white focus:outline-none focus:border-violet-500 text-sm font-medium"
                    >
                      {THEMES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.desc})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Text Density Selector */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                    Množství textu na slidech:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setTextDensity('bullets')}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        textDensity === 'bullets'
                          ? 'bg-cyan-500/15 border-cyan-400 ring-2 ring-cyan-500/30'
                          : 'bg-zinc-950/60 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 text-cyan-300 font-bold text-sm">
                        <ListFilter className="w-4 h-4" />
                        <span>Odrážky</span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Úderné klíčové body a tučné highlighty. Ideální pro přednášení naživo.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTextDensity('concise')}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        textDensity === 'concise'
                          ? 'bg-violet-600/15 border-violet-500 ring-2 ring-violet-500/30'
                          : 'bg-zinc-950/60 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 text-violet-400 font-bold text-sm">
                        <FileText className="w-4 h-4" />
                        <span>Stručně</span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Vyvážený a čistý obsah. 1–2 výstižné věty na kartu či bod.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTextDensity('detailed')}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        textDensity === 'detailed'
                          ? 'bg-emerald-600/15 border-emerald-500 ring-2 ring-emerald-500/30'
                          : 'bg-zinc-950/60 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 text-emerald-400 font-bold text-sm">
                        <BookOpen className="w-4 h-4" />
                        <span>Detailní</span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Hluboký analytický rozbor, reálná fakta, data a maximální kontext.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Doplňující kontext a instrukce */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
                      Doplňující kontext a instrukce:
                    </label>
                    <span className="text-[11px] text-zinc-500">Volitelné</span>
                  </div>
                  <textarea
                    rows={mode === 'autopilot' ? 2 : 3}
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="např. Zaměř se na středoškolské studenty, přidej šokující statistiku, vyhni se zbytečnému žargonu..."
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 text-sm resize-none"
                  />
                </div>
              </div>

              {/* PRAVÝ SLOUPEC: Autopilot podrobný rozpis slidů */}
              {mode === 'autopilot' && (
                <div className="space-y-4 flex flex-col h-full border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-6 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-emerald-400 block flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5" />
                        Podrobný rozpis slidů (1 až {slideCount}):
                      </label>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Napište, co má být na každém slidu, a případně připojte vlastní obrázek.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 flex-1 max-h-[62vh] overflow-y-auto pr-1 scrollbar-thin">
                    {autopilotSlides.map((slide, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-zinc-950/70 border border-white/10 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-black px-2.5 py-1 rounded-md bg-white/10 text-white">
                            Slide {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) =>
                              handleUpdateAutopilotSlide(idx, 'title', e.target.value)
                            }
                            placeholder={`Název slidu ${idx + 1}`}
                            className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-white text-xs font-bold focus:outline-none focus:border-emerald-500"
                          />
                          <select
                            value={slide.layout || ''}
                            onChange={(e) =>
                              handleUpdateAutopilotSlide(idx, 'layout', e.target.value || undefined)
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-xs text-zinc-300 focus:outline-none"
                          >
                            <option value="">Layout: Auto</option>
                            {LAYOUT_OPTIONS.map((l) => (
                              <option key={l.id} value={l.id}>
                                {l.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <textarea
                          rows={2}
                          value={slide.notes}
                          onChange={(e) =>
                            handleUpdateAutopilotSlide(idx, 'notes', e.target.value)
                          }
                          placeholder="Co přesně má být na tomto slidu? (body, statistiky, myšlenky...)"
                          className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-emerald-500 resize-none"
                        />

                        {/* Image uploader for this slide */}
                        <div className="flex items-center justify-between pt-1">
                          {slide.imageUrl ? (
                            <div className="flex items-center gap-3">
                              <img
                                src={slide.imageUrl}
                                alt="Náhled"
                                className="w-12 h-10 object-cover rounded-lg border border-white/20"
                              />
                              <span className="text-xs text-emerald-400 font-semibold">
                                Obrázek přiložen
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(idx)}
                                className="p-1 rounded hover:bg-white/10 text-red-400"
                                title="Odstranit obrázek"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-zinc-300 cursor-pointer transition-colors">
                              <Upload className="w-3.5 h-3.5 text-zinc-400" />
                              <span>Nahrát obrázek ke slidu</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload(idx, e)}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-white transition-colors"
              >
                Zrušit
              </button>
              <button
                type="submit"
                className="px-7 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-violet-600/30 transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
              >
                <span>Vygenerovat prezentaci</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
