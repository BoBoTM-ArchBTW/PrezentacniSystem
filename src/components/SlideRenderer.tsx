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
        bg: 'bg-gradient-to-br from-[#030712] via-[#0b132b] to-[#030712]',
        textColor: 'text-slate-100',
        mutedText: 'text-cyan-200/70',
        cardBg: 'bg-slate-900/60 backdrop-blur-xl border border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.1)]',
        accentBadge: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30',
        gradientHeading: 'bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent',
        accentColor: 'text-cyan-400',
        accentBorder: 'border-cyan-400',
        accentBg: 'bg-cyan-500',
      };
    case 'minimal-light':
      return {
        bg: 'bg-gradient-to-br from-slate-50 via-white to-slate-100',
        textColor: 'text-slate-900',
        mutedText: 'text-slate-500',
        cardBg: 'bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-xl shadow-slate-200/50',
        accentBadge: 'bg-orange-500/10 text-orange-600 border border-orange-500/20',
        gradientHeading: 'bg-gradient-to-r from-slate-900 via-orange-600 to-amber-600 bg-clip-text text-transparent',
        accentColor: 'text-orange-600',
        accentBorder: 'border-orange-500',
        accentBg: 'bg-orange-500',
      };
    case 'academic-serif':
      return {
        bg: 'bg-gradient-to-br from-[#0c121e] via-[#111c2e] to-[#0c121e]',
        textColor: 'text-amber-50',
        mutedText: 'text-amber-200/60',
        cardBg: 'bg-slate-900/60 backdrop-blur-xl border border-amber-500/20 shadow-2xl',
        accentBadge: 'bg-amber-500/10 text-amber-300 border border-amber-500/30 font-serif',
        gradientHeading: 'bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent font-serif',
        accentColor: 'text-amber-400',
        accentBorder: 'border-amber-400',
        accentBg: 'bg-amber-500',
      };
    case 'emerald-tech':
      return {
        bg: 'bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#022c22]',
        textColor: 'text-emerald-50',
        mutedText: 'text-emerald-200/70',
        cardBg: 'bg-emerald-950/50 backdrop-blur-xl border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]',
        accentBadge: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
        gradientHeading: 'bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent',
        accentColor: 'text-emerald-400',
        accentBorder: 'border-emerald-400',
        accentBg: 'bg-emerald-500',
      };
    case 'modern-dark':
    default:
      return {
        bg: 'bg-gradient-to-br from-[#09090b] via-[#120e24] to-[#09090b]',
        textColor: 'text-zinc-50',
        mutedText: 'text-zinc-400',
        cardBg: 'bg-zinc-900/60 backdrop-blur-xl border border-violet-500/20 shadow-[0_0_35px_rgba(139,92,246,0.12)]',
        accentBadge: 'bg-violet-500/10 text-violet-300 border border-violet-500/30',
        gradientHeading: 'bg-gradient-to-r from-violet-300 via-purple-300 to-pink-300 bg-clip-text text-transparent',
        accentColor: 'text-violet-400',
        accentBorder: 'border-violet-400',
        accentBg: 'bg-violet-500',
      };
  }
}

// Dynamická Lucide ikona
function RenderIcon({ name, className }: { name?: string; className?: string }) {
  if (!name) return <LucideIcons.Sparkles className={className || 'w-6 h-6'} />;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.Sparkles;
  return <IconComponent className={className || 'w-6 h-6'} />;
}

export default function SlideRenderer({ slide, theme, index, total }: SlideRendererProps) {
  const styles = getThemeClasses(theme);

  return (
    <div className={`relative w-full h-full flex flex-col justify-between p-8 sm:p-12 md:p-16 lg:p-20 overflow-hidden select-none transition-all duration-500 ${styles.textColor}`}>
      {/* Background ambient decorative glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-current opacity-[0.03] blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-current opacity-[0.03] blur-3xl pointer-events-none" />

      {/* Main Slide Content Area */}
      <div className="relative z-10 my-auto w-full max-w-6xl mx-auto flex flex-col justify-center animate-fadeIn">
        {slide.layout === 'hero' && (
          <div className="text-center space-y-6 md:space-y-8 flex flex-col items-center">
            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${styles.accentBadge}`}>
              <LucideIcons.Sparkles className="w-3.5 h-3.5" />
              Prezentace
            </div>
            <h1 className={`text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1] max-w-4xl ${styles.gradientHeading}`}>
              {slide.title}
            </h1>
            {slide.subtitle && (
              <p className={`text-lg sm:text-2xl font-medium max-w-2xl leading-relaxed ${styles.mutedText}`}>
                {slide.subtitle}
              </p>
            )}
            <div className="pt-4 flex items-center gap-3 text-xs sm:text-sm font-medium opacity-60">
              <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10">Šipka ◀ / ▶</span>
              <span>nebo mezerník pro posun</span>
            </div>
          </div>
        )}

        {slide.layout === 'split-image' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="md:col-span-7 space-y-6">
              <div className="space-y-3">
                <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${styles.gradientHeading}`}>
                  {slide.title}
                </h2>
                {slide.subtitle && <p className={`text-lg sm:text-xl font-medium ${styles.mutedText}`}>{slide.subtitle}</p>}
              </div>

              {slide.bullets && slide.bullets.length > 0 && (
                <ul className="space-y-4 pt-2">
                  {slide.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-3.5 text-base sm:text-lg leading-relaxed">
                      <div className={`w-2.5 h-2.5 rounded-full mt-2.5 shrink-0 ${styles.accentBg}`} />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="md:col-span-5 flex flex-col items-center justify-center">
              {slide.imageUrl ? (
                <div className="w-full relative group">
                  <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                    <img
                      src={slide.imageUrl}
                      alt={slide.title}
                      className="w-full h-72 sm:h-84 md:h-96 object-cover transform group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  {slide.imageCaption && (
                    <p className={`mt-3 text-center text-xs sm:text-sm font-medium ${styles.mutedText}`}>
                      {slide.imageCaption}
                    </p>
                  )}
                </div>
              ) : (
                <div className={`w-full h-72 sm:h-84 md:h-96 rounded-2xl flex flex-col items-center justify-center p-6 text-center border-2 border-dashed ${styles.cardBg}`}>
                  <LucideIcons.Image className={`w-16 h-16 mb-4 opacity-40 ${styles.accentColor}`} />
                  <p className={`text-base font-medium max-w-xs ${styles.mutedText}`}>
                    {slide.imageCaption || 'Vizuální koncept'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {slide.layout === 'cards-grid' && (
          <div className="space-y-8 sm:space-y-10">
            <div className="space-y-3 text-center md:text-left">
              <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${styles.gradientHeading}`}>
                {slide.title}
              </h2>
              {slide.subtitle && <p className={`text-lg sm:text-xl font-medium ${styles.mutedText}`}>{slide.subtitle}</p>}
            </div>

            <div className={`grid grid-cols-1 sm:grid-cols-2 ${(slide.cards?.length || 0) >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6`}>
              {slide.cards?.map((card, idx) => (
                <div
                  key={idx}
                  className={`p-6 sm:p-7 rounded-2xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${styles.cardBg}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-2.5 rounded-xl ${styles.accentBadge}`}>
                        <RenderIcon name={card.icon} className="w-5 h-5" />
                      </div>
                      <span className={`text-xs font-bold tracking-widest uppercase opacity-40`}>0{idx + 1}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2.5">{card.title}</h3>
                    <p className={`text-sm sm:text-base leading-relaxed ${styles.mutedText}`}>{card.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'big-stat' && (
          <div className="flex flex-col items-center text-center space-y-8">
            <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${styles.gradientHeading}`}>
              {slide.title}
            </h2>

            <div className={`px-10 py-12 sm:px-16 sm:py-16 rounded-3xl flex flex-col items-center max-w-2xl w-full ${styles.cardBg}`}>
              <div className={`text-6xl sm:text-8xl md:text-9xl font-black tracking-tight leading-none mb-4 ${styles.gradientHeading}`}>
                {slide.stat?.value || '99%'}
              </div>
              <div className="text-xl sm:text-2xl font-bold mb-2">
                {slide.stat?.label}
              </div>
              {slide.stat?.detail && (
                <p className={`text-sm sm:text-base max-w-md ${styles.mutedText}`}>
                  {slide.stat.detail}
                </p>
              )}
            </div>
          </div>
        )}

        {slide.layout === 'comparison' && (
          <div className="space-y-8">
            <div className="space-y-3 text-center">
              <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${styles.gradientHeading}`}>
                {slide.title}
              </h2>
              {slide.subtitle && <p className={`text-lg sm:text-xl font-medium ${styles.mutedText}`}>{slide.subtitle}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              <div className={`p-7 sm:p-8 rounded-2xl ${styles.cardBg}`}>
                <h3 className="text-xl font-bold pb-4 border-b border-white/10 mb-5 flex items-center gap-2">
                  <LucideIcons.Layers className="w-5 h-5 opacity-70" />
                  {slide.comparison?.leftTitle || 'Varianta A'}
                </h3>
                <ul className="space-y-3.5">
                  {slide.comparison?.leftItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm sm:text-base leading-relaxed">
                      <LucideIcons.Minus className="w-4 h-4 mt-1 opacity-50 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`p-7 sm:p-8 rounded-2xl border-2 ${styles.cardBg} ${styles.accentBorder}`}>
                <h3 className={`text-xl font-bold pb-4 border-b border-white/10 mb-5 flex items-center gap-2 ${styles.accentColor}`}>
                  <LucideIcons.Zap className="w-5 h-5" />
                  {slide.comparison?.rightTitle || 'Varianta B'}
                </h3>
                <ul className="space-y-3.5">
                  {slide.comparison?.rightItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm sm:text-base leading-relaxed">
                      <LucideIcons.Check className={`w-4 h-4 mt-1 shrink-0 ${styles.accentColor}`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {slide.layout === 'timeline' && (
          <div className="space-y-8 sm:space-y-10">
            <div className="space-y-3 text-center md:text-left">
              <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${styles.gradientHeading}`}>
                {slide.title}
              </h2>
              {slide.subtitle && <p className={`text-lg sm:text-xl font-medium ${styles.mutedText}`}>{slide.subtitle}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {slide.timeline?.map((step, idx) => (
                <div key={idx} className={`p-6 rounded-2xl flex flex-col justify-between ${styles.cardBg}`}>
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-md text-xs font-black tracking-wider uppercase mb-4 ${styles.accentBg} text-black`}>
                      {step.step}
                    </span>
                    <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                    <p className={`text-sm leading-relaxed ${styles.mutedText}`}>{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'quote' && (
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto space-y-6">
            <LucideIcons.Quote className={`w-16 h-16 opacity-30 ${styles.accentColor}`} />
            <blockquote className="text-2xl sm:text-4xl md:text-5xl font-semibold leading-relaxed tracking-tight">
              &ldquo;{slide.quote?.text || slide.title}&rdquo;
            </blockquote>
            {slide.quote?.author && (
              <div className={`text-lg sm:text-xl font-bold tracking-wide pt-2 ${styles.accentColor}`}>
                — {slide.quote.author}
              </div>
            )}
          </div>
        )}

        {slide.layout === 'conclusion' && (
          <div className="flex flex-col items-center text-center space-y-6 max-w-3xl mx-auto">
            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${styles.accentBadge}`}>
              <LucideIcons.CheckCircle2 className="w-3.5 h-3.5" />
              Závěr & Shrnutí
            </div>
            <h2 className={`text-4xl sm:text-6xl font-extrabold tracking-tight ${styles.gradientHeading}`}>
              {slide.title}
            </h2>
            {slide.subtitle && <p className={`text-lg sm:text-xl font-medium ${styles.mutedText}`}>{slide.subtitle}</p>}

            {slide.bullets && slide.bullets.length > 0 && (
              <div className={`p-6 sm:p-8 rounded-2xl w-full text-left my-4 ${styles.cardBg}`}>
                <ul className="space-y-3.5">
                  {slide.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-base sm:text-lg">
                      <LucideIcons.Sparkles className={`w-5 h-5 mt-1 shrink-0 ${styles.accentColor}`} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className={`text-xl sm:text-2xl font-bold pt-4 ${styles.accentColor}`}>
              Děkuji za pozornost! Máte nějaké otázky?
            </div>
          </div>
        )}

        {slide.layout === 'bullet-list' && (
          <div className="space-y-8 max-w-4xl mx-auto w-full">
            <div className="space-y-3">
              <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${styles.gradientHeading}`}>
                {slide.title}
              </h2>
              {slide.subtitle && <p className={`text-lg sm:text-xl font-medium ${styles.mutedText}`}>{slide.subtitle}</p>}
            </div>

            <ul className="space-y-4 pt-4">
              {slide.bullets?.map((bullet, idx) => (
                <li
                  key={idx}
                  className={`p-5 sm:p-6 rounded-2xl flex items-start gap-4 text-base sm:text-xl leading-relaxed transition-all duration-200 hover:translate-x-2 ${styles.cardBg}`}
                >
                  <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${styles.accentBadge}`}>
                    <LucideIcons.ChevronRight className="w-4 h-4" />
                  </div>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Slide footer metadata */}
      <div className="relative z-10 flex items-center justify-between text-xs font-semibold opacity-40 pt-4">
        <span>{slide.title}</span>
        <span>{index + 1} / {total}</span>
      </div>
    </div>
  );
}
