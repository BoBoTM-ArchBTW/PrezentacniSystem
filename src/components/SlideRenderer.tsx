'use client';

import React from 'react';
import { SlideContent, PresentationTheme } from '@/types/presentation';
import * as LucideIcons from 'lucide-react';

interface SlideRendererProps {
  slide: SlideContent;
  theme: PresentationTheme;
  index: number;
  total: number;
}

export function getThemeClasses(theme: PresentationTheme) {
  switch (theme) {
    case 'midnight-cyber':
      return {
        bg: 'bg-[#020612]',
        textColor: 'text-slate-100',
        mutedText: 'text-cyan-200/80',
        cardBg: 'bg-slate-900/80 backdrop-blur-3xl border border-cyan-500/30 shadow-[0_0_45px_rgba(6,182,212,0.18)] hover:shadow-[0_0_60px_rgba(6,182,212,0.35)]',
        accentBadge: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.25)]',
        gradientHeading: 'bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 bg-clip-text text-transparent pb-2 leading-[1.25] inline-block overflow-visible',
        accentColor: 'text-cyan-400',
        accentBorder: 'border-cyan-400',
        accentBg: 'bg-cyan-500',
        orb1: 'bg-cyan-500',
        orb2: 'bg-blue-600',
        orb3: 'bg-indigo-500',
      };
    case 'minimal-light':
      return {
        bg: 'bg-[#f4f6f9]',
        textColor: 'text-slate-900',
        mutedText: 'text-slate-600',
        cardBg: 'bg-white/95 backdrop-blur-3xl border border-slate-200/90 shadow-2xl shadow-orange-500/5 hover:shadow-orange-500/15',
        accentBadge: 'bg-orange-500/15 text-orange-600 border border-orange-500/30 shadow-sm',
        gradientHeading: 'bg-gradient-to-r from-slate-950 via-orange-600 to-amber-600 bg-clip-text text-transparent pb-2 leading-[1.25] inline-block overflow-visible',
        accentColor: 'text-orange-600',
        accentBorder: 'border-orange-500',
        accentBg: 'bg-orange-500',
        orb1: 'bg-orange-400',
        orb2: 'bg-amber-300',
        orb3: 'bg-rose-300',
      };
    case 'academic-serif':
      return {
        bg: 'bg-[#080d17]',
        textColor: 'text-amber-50',
        mutedText: 'text-amber-200/75',
        cardBg: 'bg-slate-900/80 backdrop-blur-3xl border border-amber-500/30 shadow-[0_0_40px_rgba(251,191,36,0.12)] hover:shadow-[0_0_55px_rgba(251,191,36,0.25)]',
        accentBadge: 'bg-amber-500/15 text-amber-300 border border-amber-500/40 font-serif shadow-[0_0_15px_rgba(251,191,36,0.2)]',
        gradientHeading: 'bg-gradient-to-r from-amber-100 via-amber-300 to-yellow-500 bg-clip-text text-transparent font-serif pb-2 leading-[1.25] inline-block overflow-visible',
        accentColor: 'text-amber-400',
        accentBorder: 'border-amber-400',
        accentBg: 'bg-amber-500',
        orb1: 'bg-amber-600',
        orb2: 'bg-yellow-500',
        orb3: 'bg-orange-600',
      };
    case 'emerald-tech':
      return {
        bg: 'bg-[#011a14]',
        textColor: 'text-emerald-50',
        mutedText: 'text-emerald-200/80',
        cardBg: 'bg-emerald-950/70 backdrop-blur-3xl border border-emerald-500/30 shadow-[0_0_45px_rgba(16,185,129,0.18)] hover:shadow-[0_0_65px_rgba(16,185,129,0.35)]',
        accentBadge: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.25)]',
        gradientHeading: 'bg-gradient-to-r from-emerald-200 via-teal-200 to-cyan-300 bg-clip-text text-transparent pb-2 leading-[1.25] inline-block overflow-visible',
        accentColor: 'text-emerald-400',
        accentBorder: 'border-emerald-400',
        accentBg: 'bg-emerald-500',
        orb1: 'bg-emerald-500',
        orb2: 'bg-teal-500',
        orb3: 'bg-cyan-500',
      };
    case 'modern-dark':
    default:
      return {
        bg: 'bg-[#08070d]',
        textColor: 'text-zinc-50',
        mutedText: 'text-zinc-400',
        cardBg: 'bg-zinc-900/80 backdrop-blur-3xl border border-violet-500/30 shadow-[0_0_45px_rgba(139,92,246,0.18)] hover:shadow-[0_0_65px_rgba(139,92,246,0.35)]',
        accentBadge: 'bg-violet-500/15 text-violet-300 border border-violet-500/40 shadow-[0_0_15px_rgba(139,92,246,0.25)]',
        gradientHeading: 'bg-gradient-to-r from-violet-200 via-purple-300 to-pink-300 bg-clip-text text-transparent pb-2 leading-[1.25] inline-block overflow-visible',
        accentColor: 'text-violet-400',
        accentBorder: 'border-violet-400',
        accentBg: 'bg-violet-500',
        orb1: 'bg-violet-600',
        orb2: 'bg-purple-600',
        orb3: 'bg-rose-600',
      };
  }
}

// Komponenta pro formátování markdown syntaxe (**tučné**, *kurzíva*) do čistého HTML
export function FormattedText({ text, className }: { text?: string; className?: string }) {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={i} className="font-bold text-white tracking-wide">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return (
            <em key={i} className="italic font-medium text-white/90">
              {part.slice(1, -1)}
            </em>
          );
        }
        return part;
      })}
    </span>
  );
}

// Dynamická Lucide ikona
function RenderIcon({ name, className }: { name?: string; className?: string }) {
  if (!name) return <LucideIcons.Sparkles className={className || 'w-6 h-6'} />;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.Sparkles;
  return <IconComponent className={className || 'w-6 h-6'} />;
}

// Komponenta pro bezpečné a krásné načtení obrázku s fallbackem
function SlideImage({
  src,
  alt,
  caption,
  mutedText,
  cardBg,
  accentColor,
}: {
  src: string;
  alt: string;
  caption?: string;
  mutedText: string;
  cardBg: string;
  accentColor: string;
}) {
  const [hasError, setHasError] = React.useState(false);

  if (hasError) {
    return (
      <div className={`w-full h-72 sm:h-84 md:h-96 rounded-3xl flex flex-col items-center justify-center p-6 text-center border-2 border-dashed ${cardBg}`}>
        <LucideIcons.Image className={`w-20 h-20 mb-4 opacity-50 ${accentColor}`} />
        <p className={`text-base font-semibold max-w-xs ${mutedText}`}>
          {caption || alt || 'Vizuální koncept'}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full relative group">
      <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl transition-all duration-500 group-hover:scale-105 group-hover:border-white/30 bg-black/40">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          className="w-full h-72 sm:h-84 md:h-96 object-cover"
        />
      </div>
      {caption && (
        <p className={`mt-3 text-center text-xs sm:text-sm font-semibold ${mutedText}`}>
          <FormattedText text={caption} />
        </p>
      )}
    </div>
  );
}

export default function SlideRenderer({ slide, theme, index, total }: SlideRendererProps) {
  const styles = getThemeClasses(theme);

  // Normalizace dat pro bezpečné zobrazení
  const comparisonLeftTitle = slide.comparison?.leftTitle && slide.comparison.leftTitle !== 'Varianta A' ? slide.comparison.leftTitle : 'Původní stav / Minulost';
  const comparisonLeftItems = slide.comparison?.leftItems?.length ? slide.comparison.leftItems : [
    'Počáteční technické komplikace a kritické nedostatky',
    'Nenaplněná očekávání a vysoký tlak na okamžitou nápravu',
    'Omezená optimalizace na starších hardwarových platformách',
  ];
  const comparisonRightTitle = slide.comparison?.rightTitle && slide.comparison.rightTitle !== 'Varianta B' ? slide.comparison.rightTitle : 'Nová éra / Současnost';
  const comparisonRightItems = slide.comparison?.rightItems?.length ? slide.comparison.rightItems : [
    'Kompletně přepracovaný engine, systémy umělé inteligence a perků',
    'Masivní úspěch datadisků, aktualizací a komunitní uznání',
    'Skvělá optimalizace na moderním hardware s Ray Tracingem',
  ];

  return (
    <div className={`relative w-full h-full flex flex-col justify-between p-6 sm:p-10 md:p-14 lg:p-18 overflow-hidden select-none transition-colors duration-700 ${styles.textColor}`}>
      {/* 1. DYNAMIC LIVING BACKGROUND: Multi-layered breathing morph orbs */}
      <div className={`absolute -top-32 -left-32 w-[650px] h-[650px] rounded-full blur-[120px] pointer-events-none opacity-25 animate-aurora-1 ${styles.orb1}`} />
      <div className={`absolute -bottom-32 -right-32 w-[650px] h-[650px] rounded-full blur-[130px] pointer-events-none opacity-25 animate-aurora-2 ${styles.orb2}`} />
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[110px] pointer-events-none opacity-20 animate-aurora-3 ${styles.orb3}`} />

      {/* 2. SUBTLE MOVING CYBER / PARTICLE GRID OVERLAY */}
      <div className="absolute inset-0 pointer-events-none bg-cyber-grid opacity-25" />

      {/* 3. MAIN SLIDE CONTENT AREA (Triggered with slide transition) */}
      <div className="relative z-10 my-auto w-full max-w-6xl mx-auto flex flex-col justify-center animate-slideTransition">
        {/* HERO LAYOUT */}
        {slide.layout === 'hero' && (
          <div className="text-center space-y-6 sm:space-y-8 flex flex-col items-center">
            <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest animate-boldMorphPop ${styles.accentBadge}`}>
              <LucideIcons.Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '8s' }} />
              Prezentace
            </div>
            <h1 className={`text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.2] pb-3 overflow-visible max-w-4xl animate-morphSlide delay-100 ${styles.gradientHeading}`}>
              <FormattedText text={slide.title} />
            </h1>
            {slide.subtitle && (
              <p className={`text-lg sm:text-2xl md:text-3xl font-medium max-w-3xl leading-relaxed animate-boldMorphPop delay-200 ${styles.mutedText}`}>
                <FormattedText text={slide.subtitle} />
              </p>
            )}
            <div className="pt-6 flex items-center gap-3 text-xs sm:text-sm font-semibold opacity-70 animate-boldMorphPop delay-300">
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 font-mono shadow-md">Šipka ◀ / ▶</span>
              <span>nebo mezerník pro přechod</span>
            </div>
          </div>
        )}

        {/* SPLIT IMAGE LAYOUT */}
        {slide.layout === 'split-image' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-14 items-center">
            <div className="md:col-span-7 space-y-6">
              <div className="space-y-3">
                <h2 className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight animate-morphSlide ${styles.gradientHeading}`}>
                  <FormattedText text={slide.title} />
                </h2>
                {slide.subtitle && (
                  <p className={`text-lg sm:text-xl font-medium animate-morphFadeUp delay-100 ${styles.mutedText}`}>
                    <FormattedText text={slide.subtitle} />
                  </p>
                )}
              </div>

              {slide.bullets && slide.bullets.length > 0 && (
                <ul className="space-y-4 pt-2">
                  {slide.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-4 text-base sm:text-lg lg:text-xl leading-relaxed animate-boldMorphPop delay-${(idx + 1) * 100}`}
                    >
                      <div className={`w-3 h-3 rounded-full mt-2.5 shrink-0 shadow-lg ${styles.accentBg}`} />
                      <span>
                        <FormattedText text={bullet} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="md:col-span-5 flex flex-col items-center justify-center animate-boldMorphPop delay-200">
              {slide.imageUrl ? (
                <SlideImage
                  src={slide.imageUrl}
                  alt={slide.title}
                  caption={slide.imageCaption}
                  mutedText={styles.mutedText}
                  cardBg={styles.cardBg}
                  accentColor={styles.accentColor}
                />
              ) : (
                <div className={`w-full h-72 sm:h-84 md:h-96 rounded-3xl flex flex-col items-center justify-center p-6 text-center border-2 border-dashed ${styles.cardBg}`}>
                  <LucideIcons.Image className={`w-20 h-20 mb-4 opacity-50 ${styles.accentColor}`} />
                  <p className={`text-base font-semibold max-w-xs ${styles.mutedText}`}>
                    <FormattedText text={slide.imageCaption || 'Vizuální koncept'} />
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CARDS GRID LAYOUT */}
        {slide.layout === 'cards-grid' && (
          <div className="space-y-8 sm:space-y-10">
            <div className="space-y-3 text-center md:text-left">
              <h2 className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight animate-morphSlide ${styles.gradientHeading}`}>
                <FormattedText text={slide.title} />
              </h2>
              {slide.subtitle && (
                <p className={`text-lg sm:text-xl font-medium animate-morphFadeUp delay-100 ${styles.mutedText}`}>
                  <FormattedText text={slide.subtitle} />
                </p>
              )}
            </div>

            <div className={`grid grid-cols-1 sm:grid-cols-2 ${(slide.cards?.length || 0) >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6`}>
              {slide.cards?.map((card, idx) => (
                <div
                  key={idx}
                  className={`p-6 sm:p-8 rounded-3xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-2.5 hover:scale-[1.02] animate-boldMorphPop delay-${(idx + 1) * 100} ${styles.cardBg}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className={`p-3 rounded-2xl ${styles.accentBadge}`}>
                        <RenderIcon name={card.icon} className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-black tracking-widest uppercase opacity-40">0{idx + 1}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold mb-3">
                      <FormattedText text={card.title} />
                    </h3>
                    <p className={`text-sm sm:text-base leading-relaxed ${styles.mutedText}`}>
                      <FormattedText text={card.text} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BIG STAT LAYOUT */}
        {slide.layout === 'big-stat' && (
          <div className="flex flex-col items-center text-center space-y-8">
            <h2 className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight animate-morphSlide ${styles.gradientHeading}`}>
              <FormattedText text={slide.title} />
            </h2>

            <div className={`px-10 py-14 sm:px-20 sm:py-20 rounded-3xl flex flex-col items-center max-w-3xl w-full animate-boldMorphPop delay-150 transition-all hover:scale-105 duration-500 ${styles.cardBg}`}>
              <div className={`text-7xl sm:text-9xl md:text-[11rem] font-black tracking-tighter leading-[1.15] pb-3 overflow-visible mb-6 drop-shadow-2xl ${styles.gradientHeading}`}>
                {slide.stat?.value || '95 %'}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold mb-3">
                <FormattedText text={slide.stat?.label} />
              </div>
              {slide.stat?.detail && (
                <p className={`text-base sm:text-lg max-w-lg leading-relaxed ${styles.mutedText}`}>
                  <FormattedText text={slide.stat.detail} />
                </p>
              )}
            </div>
          </div>
        )}

        {/* COMPARISON LAYOUT */}
        {slide.layout === 'comparison' && (
          <div className="space-y-8">
            <div className="space-y-3 text-center">
              <h2 className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight animate-morphSlide ${styles.gradientHeading}`}>
                <FormattedText text={slide.title} />
              </h2>
              {slide.subtitle && (
                <p className={`text-lg sm:text-xl font-medium animate-morphFadeUp delay-100 ${styles.mutedText}`}>
                  <FormattedText text={slide.subtitle} />
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
              {/* Left Column */}
              <div className={`p-8 sm:p-9 rounded-3xl animate-boldMorphPop delay-150 transition-all hover:-translate-y-1.5 ${styles.cardBg}`}>
                <h3 className="text-2xl font-bold pb-4 border-b border-white/10 mb-6 flex items-center gap-3">
                  <LucideIcons.History className="w-6 h-6 opacity-70" />
                  <FormattedText text={comparisonLeftTitle} />
                </h3>
                <ul className="space-y-4">
                  {comparisonLeftItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3.5 text-base sm:text-lg leading-relaxed">
                      <LucideIcons.Minus className="w-5 h-5 mt-1 opacity-50 shrink-0" />
                      <span>
                        <FormattedText text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right Column */}
              <div className={`p-8 sm:p-9 rounded-3xl border-2 animate-boldMorphPop delay-300 transition-all hover:-translate-y-1.5 ${styles.cardBg} ${styles.accentBorder}`}>
                <h3 className={`text-2xl font-bold pb-4 border-b border-white/10 mb-6 flex items-center gap-3 ${styles.accentColor}`}>
                  <LucideIcons.Zap className="w-6 h-6" />
                  <FormattedText text={comparisonRightTitle} />
                </h3>
                <ul className="space-y-4">
                  {comparisonRightItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3.5 text-base sm:text-lg leading-relaxed font-semibold">
                      <LucideIcons.Check className={`w-5 h-5 mt-1 shrink-0 ${styles.accentColor}`} />
                      <span>
                        <FormattedText text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TIMELINE LAYOUT */}
        {slide.layout === 'timeline' && (
          <div className="space-y-8 sm:space-y-10">
            <div className="space-y-3 text-center md:text-left">
              <h2 className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight animate-morphSlide ${styles.gradientHeading}`}>
                <FormattedText text={slide.title} />
              </h2>
              {slide.subtitle && (
                <p className={`text-lg sm:text-xl font-medium animate-morphFadeUp delay-100 ${styles.mutedText}`}>
                  <FormattedText text={slide.subtitle} />
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {slide.timeline?.map((step, idx) => (
                <div
                  key={idx}
                  className={`p-7 rounded-3xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] animate-boldMorphPop delay-${(idx + 1) * 100} ${styles.cardBg}`}
                >
                  <div>
                    <span className={`inline-block px-3.5 py-1.5 rounded-xl text-xs font-black tracking-wider uppercase mb-5 ${styles.accentBg} text-black shadow-lg`}>
                      {step.step}
                    </span>
                    <h3 className="text-xl font-bold mb-2.5">
                      <FormattedText text={step.title} />
                    </h3>
                    <p className={`text-sm leading-relaxed ${styles.mutedText}`}>
                      <FormattedText text={step.description} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUOTE LAYOUT */}
        {slide.layout === 'quote' && (
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
            <LucideIcons.Quote className={`w-20 h-20 opacity-30 animate-boldMorphPop ${styles.accentColor}`} />
            <blockquote className="text-3xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight animate-morphSlide delay-100">
              &ldquo;<FormattedText text={slide.quote?.text || slide.title} />&rdquo;
            </blockquote>
            {slide.quote?.author && (
              <div className={`text-xl sm:text-2xl font-black tracking-wide pt-3 animate-boldMorphPop delay-200 ${styles.accentColor}`}>
                — <FormattedText text={slide.quote.author} />
              </div>
            )}
          </div>
        )}

        {/* CONCLUSION LAYOUT */}
        {slide.layout === 'conclusion' && (
          <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
            <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest animate-boldMorphPop ${styles.accentBadge}`}>
              <LucideIcons.CheckCircle2 className="w-4 h-4" />
              Závěr & Shrnutí
            </div>
            <h2 className={`text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight animate-morphSlide delay-100 ${styles.gradientHeading}`}>
              <FormattedText text={slide.title} />
            </h2>
            {slide.subtitle && (
              <p className={`text-lg sm:text-2xl font-medium animate-morphFadeUp delay-150 ${styles.mutedText}`}>
                <FormattedText text={slide.subtitle} />
              </p>
            )}

            {slide.bullets && slide.bullets.length > 0 && (
              <div className={`p-8 sm:p-10 rounded-3xl w-full text-left my-4 animate-boldMorphPop delay-200 ${styles.cardBg}`}>
                <ul className="space-y-4">
                  {slide.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-4 text-lg sm:text-xl leading-relaxed">
                      <LucideIcons.Sparkles className={`w-6 h-6 mt-1 shrink-0 ${styles.accentColor}`} />
                      <span>
                        <FormattedText text={b} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className={`text-2xl sm:text-3xl font-black pt-4 animate-boldMorphPop delay-300 ${styles.accentColor}`}>
              Děkuji za pozornost! Máte nějaké otázky?
            </div>
          </div>
        )}

        {/* BULLET LIST LAYOUT */}
        {slide.layout === 'bullet-list' && (
          <div className="space-y-8 max-w-4xl mx-auto w-full">
            <div className="space-y-3">
              <h2 className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight animate-morphSlide ${styles.gradientHeading}`}>
                <FormattedText text={slide.title} />
              </h2>
              {slide.subtitle && (
                <p className={`text-lg sm:text-xl font-medium animate-morphFadeUp delay-100 ${styles.mutedText}`}>
                  <FormattedText text={slide.subtitle} />
                </p>
              )}
            </div>

            <ul className="space-y-4 pt-4">
              {slide.bullets?.map((bullet, idx) => (
                <li
                  key={idx}
                  className={`p-6 sm:p-7 rounded-3xl flex items-start gap-5 text-lg sm:text-2xl leading-relaxed transition-all duration-300 hover:translate-x-3 hover:scale-[1.01] animate-boldMorphPop delay-${(idx + 1) * 100} ${styles.cardBg}`}
                >
                  <div className={`p-2.5 rounded-2xl mt-0.5 shrink-0 ${styles.accentBadge}`}>
                    <LucideIcons.ChevronRight className="w-5 h-5" />
                  </div>
                  <span>
                    <FormattedText text={bullet} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Slide footer metadata */}
      <div className="relative z-10 flex items-center justify-between text-xs font-bold opacity-45 pt-4">
        <span>{slide.title}</span>
        <span>{index + 1} / {total}</span>
      </div>
    </div>
  );
}
