'use client';

import React, { useState, useEffect } from 'react';
import { Presentation } from '@/types/presentation';
import {
  getPresentations,
  deletePresentation,
  duplicatePresentation,
  savePresentation,
  importFromJson,
} from '@/lib/storage';
import DashboardHeader from '@/components/DashboardHeader';
import PresentationCard from '@/components/PresentationCard';
import CreatePresentationModal from '@/components/CreatePresentationModal';
import SettingsModal from '@/components/SettingsModal';
import {
  Flame,
  Plus,
  Loader2,
  Presentation as PresentationIcon,
  PlayCircle,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function DashboardPage() {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const loadData = async () => {
    try {
      const list = await getPresentations();
      setPresentations(list);
    } catch (err) {
      console.error('Error loading presentations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: string) => {
    await deletePresentation(id);
    await loadData();
  };

  const handleDuplicate = async (id: string) => {
    await duplicatePresentation(id);
    await loadData();
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importFromJson(file);
      await loadData();
    } catch (err: any) {
      alert(`Chyba při importu: ${err.message || 'Neplatný soubor'}`);
    }
    e.target.value = '';
  };

  const createDemoPresentation = async () => {
    const demo: Presentation = {
      id: `pres_demo_${Date.now()}`,
      title: 'Proč PowerPoint umírá & Nástup FckPowerPoint',
      topic: 'Revoluce v prezentačních nástrojích',
      mode: 'fsd',
      theme: 'modern-dark',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      slides: [
        {
          id: 'slide_1',
          layout: 'hero',
          title: 'Konec nudných PowerPointů',
          subtitle: 'Jak moderní webové technologie, fluidní Morph animace a AI mění způsob, jakým předáváme myšlenky',
          speakerNotes: 'Dobrý den všem. Dnes se podíváme na to, proč staré nástroje jako PowerPoint přestávají stačit modernímu publiku a jak můžeme využít HTML, CSS a Gemini API pro tvorbu dechberoucích prezentací s plynulými přechody.',
        },
        {
          id: 'slide_2',
          layout: 'cards-grid',
          title: '3 Hlavní slabiny tradičních prezentací',
          subtitle: 'Proč publikum během prezentace v PowerPointu usíná',
          cards: [
            {
              title: 'Přeplněné nudné texty',
              text: 'Čtení dlouhých odstavců z projekčního plátna zabíjí pozornost publika během prvních 3 minut. Lidé neumí číst a poslouchat zároveň.',
              icon: 'FileText',
            },
            {
              title: 'Zastaralý design z roku 2010',
              text: 'Obdélníkové tabulky bez mikronanimací, moderní typografie, kontrastu a vizuální dynamiky, které působí lacině.',
              icon: 'Palette',
            },
            {
              title: 'Nekompatibilita a formáty',
              text: 'Rozhozené fonty na cizích počítačích ve škole, licence, nutnost instalace a neohrabané přeposílání souborů.',
              icon: 'Laptop',
            },
          ],
          speakerNotes: 'Každý z nás to zažil: přednášející otočený zády, čtoucí větu po větě ze slajdu s deseti odrážkami. Tomu se říká Death by PowerPoint.',
        },
        {
          id: 'slide_3',
          layout: 'big-stat',
          title: 'Pozornost publika klesá',
          stat: {
            value: '8 sekund',
            label: 'Průměrná doba udržení pozornosti',
            detail: 'Pokud slide nezaujme do osmi sekund, posluchač v sále sahá po telefonu.',
          },
          speakerNotes: 'Studie ukazují, že na první vizuální dojem máme jen pár sekund. Pokud prezentace nevypadá profesionálně a živě, zpráva se okamžitě vytrácí.',
        },
        {
          id: 'slide_4',
          layout: 'comparison',
          title: 'Starý svět vs FckPowerPoint',
          subtitle: 'Klíčové rozdíly v přístupu a výsledném dojmu',
          comparison: {
            leftTitle: 'Tradiční PowerPoint',
            leftItems: [
              'Těžkopádný software vyžadující placené licence',
              'Hodiny manuálního zarovnávání rámečků a písma',
              'Statické, nudné přechody a absence hloubky',
              'Omezené sdílení na webu a nekompatibilita',
            ],
            rightTitle: 'FckPowerPoint + Gemini AI',
            rightItems: [
              'Běží v každém prohlížeči kdekoliv na světě bez instalace',
              'Kompletní struktura a reálný obsah vygenerovaný za 15 sekund',
              'Fluidní Morph animace a PowerPoint ovládání šipkami/ESC',
              'Cloudová synchronizace přes Supabase + offline export',
            ],
          },
          speakerNotes: 'Tento kontrast mluví sám za sebe. Proč trávit hodiny přetahováním rámečků, když AI vytvoří hluboký obsah a webový engine se postará o dokonalý design?',
        },
        {
          id: 'slide_5',
          layout: 'timeline',
          title: 'Jak funguje tvorba v FckPowerPoint',
          subtitle: 'Od nápadu po promítání ve třech jednoduchých krocích',
          timeline: [
            {
              step: '1',
              title: 'Zadání tématu',
              description: 'Zvolte FSD pro bleskový automatický návrh, nebo Autopilot s podrobnými poznámkami a obrázky pro každý slide.',
            },
            {
              step: '2',
              title: 'AI Generování',
              description: 'Gemini analyzuje téma, vybere ideální šablony a naplní je hlubokým textem, fakty i řečnickými poznámkami.',
            },
            {
              step: '3',
              title: 'Promítání & Morph',
              description: 'Ovládání šipkami a ESC, plynulé animace mezi slidy, fullscreen a možnost stáhnout standalone offline HTML.',
            },
          ],
          speakerNotes: 'Celý proces zabere zlomek minuty. Ať už spěcháte na školní hodinu nebo firemní meeting, výsledek vypadá jako práce designérského studia.',
        },
        {
          id: 'slide_6',
          layout: 'conclusion',
          title: 'Budoucnost prezentací je tady',
          subtitle: 'Krásné, úderné a dostupné na jeden klik',
          bullets: [
            'Otevřené webové standardy HTML & CSS nahrazují uzavřené formáty',
            'Gemini API se postará o věcnou hloubku, logickou návaznost a fakta',
            'Plné PowerPoint ovládání s plynulými Morph přechody a poznámkami pro řečníka',
          ],
          speakerNotes: 'Děkuji vám za pozornost. Nyní se můžete zeptat na cokoliv, nebo stisknout ESC a vytvořit svou vlastní prezentaci v FckPowerPoint!',
        },
      ],
    };

    await savePresentation(demo);
    await loadData();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Top Header */}
      <DashboardHeader
        onOpenNewModal={() => setIsCreateModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onImportJson={handleImportJson}
      />

      {/* Main Dashboard Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Banner with modes highlight */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-950/40 via-violet-950/30 to-zinc-900 border border-rose-500/20 p-8 sm:p-10">
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-400 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center gap-1.5 w-fit">
              <Flame className="w-3.5 h-3.5" /> Vítejte v FckPowerPoint
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Prezentace, které vypadají jako z roku 2026.
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Žádné nudné slidery. Krásné HTML/CSS prezentace generované pomocí <strong>Gemini AI</strong>, s fluidními Morph animacemi, ovládané šipkami a ESC jako v PowerPointu.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-rose-600 hover:opacity-90 text-white font-bold text-sm shadow-lg shadow-rose-600/20 transition-all"
              >
                <Plus className="w-4 h-4" />
                Vytvořit prezentaci
              </button>
              {presentations.length === 0 && (
                <button
                  onClick={createDemoPresentation}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white font-semibold text-sm border border-white/10 transition-colors"
                >
                  <PlayCircle className="w-4 h-4 text-rose-400" />
                  Vyzkoušet Demo prezentaci
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Presentation List Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-white tracking-tight">Moje Prezentace</h3>
              <span className="text-xs font-bold text-zinc-400 px-2.5 py-0.5 rounded-full bg-zinc-900 border border-white/10">
                {presentations.length}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
              <p className="text-sm text-zinc-400">Načítám prezentace z databáze...</p>
            </div>
          ) : presentations.length === 0 ? (
            /* Empty State */
            <div className="py-20 px-6 rounded-3xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-center space-y-4 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20">
                <PresentationIcon className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xl font-bold text-white">Zatím žádné prezentace</h4>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-sm">
                  Vytvořte svou první prezentaci pomocí FSD (Full Self-Driving) nebo režimu Autopilot s podrobným plánem.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs shadow-lg shadow-violet-600/30 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Vytvořit novou
                </button>
                <button
                  onClick={createDemoPresentation}
                  className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-semibold text-xs border border-white/10 transition-colors flex items-center gap-2"
                >
                  <PlayCircle className="w-4 h-4 text-rose-400" /> Nahrát Demo
                </button>
              </div>
            </div>
          ) : (
            /* Grid of Presentations */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {presentations.map((pres) => (
                <PresentationCard
                  key={pres.id}
                  presentation={pres}
                  onDuplicate={handleDuplicate}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>

        {/* Quick Guide section */}
        <section className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-400">
          <div className="space-y-2">
            <h5 className="font-bold text-zinc-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-rose-400" />
              Režim FSD vs Autopilot
            </h5>
            <p className="leading-relaxed">
              <strong>FSD (Full Self-Driving):</strong> Skvělé, když potřebujete prezentaci hned. Zadáte téma a volitelný kontext a AI se postará o celou strukturu, hluboký obsah i šablony.
            </p>
            <p className="leading-relaxed">
              <strong>Autopilot:</strong> Ideální, když máte přesnou představu o jednotlivých slajdech. Můžete definovat obsah pro každý slide a nahrát vlastní obrázky.
            </p>
          </div>

          <div className="space-y-2">
            <h5 className="font-bold text-zinc-200 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-400" />
              PowerPoint Ovládání s Morph přechody
            </h5>
            <ul className="space-y-1 text-zinc-400">
              <li>• <strong>Šipky vpravo / vlevo</strong> nebo Mezerník – plynulý přechod s fluidní animací</li>
              <li>• <strong>ESC</strong> – okamžitý návrat zpět na domovskou obrazovku</li>
              <li>• <strong>F</strong> – celá obrazovka (Fullscreen) bez rušivých prvků</li>
              <li>• <strong>O</strong> – přehledová mřížka všech miniatur pro rychlý skok</li>
              <li>• <strong>S</strong> – řečnické poznámky pro prezentujícího</li>
            </ul>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        FckPowerPoint • Konec nudným prezentacím
      </footer>

      {/* Modals */}
      <CreatePresentationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onPresentationCreated={() => loadData()}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        onSettingsSaved={() => loadData()}
      />
    </div>
  );
}
