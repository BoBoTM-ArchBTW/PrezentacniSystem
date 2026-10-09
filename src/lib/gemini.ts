import { GoogleGenAI, Type } from '@google/genai';
import {
  GeneratePresentationRequest,
  Presentation,
  SlideContent,
  TextDensity,
} from '@/types/presentation';
import { fetchHighResWebImage } from '@/lib/webImages';

// Schéma pro strukturovaný výstup z Gemini
const presentationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Chytlavý a profesionální název celé prezentace.',
    },
    slides: {
      type: Type.ARRAY,
      description: 'Pole slidů prezentace v logickém pořadí.',
      items: {
        type: Type.OBJECT,
        properties: {
          layout: {
            type: Type.STRING,
            enum: [
              'hero',
              'split-image',
              'cards-grid',
              'big-stat',
              'comparison',
              'timeline',
              'quote',
              'bullet-list',
              'conclusion',
            ],
            description:
              'Vhodné rozvržení pro tento slide. POZOR: Slide 1 MUSÍ mít layout "hero", poslední slide MUSÍ mít layout "conclusion"! Mezi nimi pestře střídej split-image, timeline, cards-grid, big-stat, comparison.',
          },
          title: {
            type: Type.STRING,
            description: 'Stručný, úderný a konkrétní nadpis slidu (žádné vágní generické fráze).',
          },
          subtitle: {
            type: Type.STRING,
            description: 'Doplňující podtitul rozvíjející hlavní myšlenku slidu (max 1 stručná věta).',
          },
          bullets: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'POVINNÉ pro každý slide: 3 až 4 úderné odrážky. V režimu ODRÁŽKY/MINIMÁLNÍ má každá odrážka POUZE 4-10 slov v heslovité formě!',
          },
          cards: {
            type: Type.ARRAY,
            description:
              '3 až 4 karty (pro layout cards-grid). V režimu ODRÁŽKY/MINIMÁLNÍ má text každé karty max 5-10 slov!',
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'Konkrétní název karty (2-3 slova)' },
                text: {
                  type: Type.STRING,
                  description:
                    'Popis karty (při režimu ODRÁŽKY POUZE 5-10 slov, při Stručně 1-2 věty do 16 slov, při Detailním bohatý rozbor)',
                },
                icon: {
                  type: Type.STRING,
                  description:
                    'Lucide ikona (Sparkles, Zap, Shield, Cpu, Target, Rocket, Lightbulb, Gamepad2, Award, Flame, Battery, Globe, Car, BarChart)',
                },
              },
              propertyOrdering: ['title', 'text', 'icon'],
              required: ['title', 'text'],
            },
          },
          stat: {
            type: Type.OBJECT,
            description: 'Výrazná statistika (pro layout big-stat).',
            properties: {
              value: { type: Type.STRING, description: 'Konkrétní hodnota (např. "30+ mil.", "86 %", "300 mil. $")' },
              label: { type: Type.STRING, description: 'Co přesně toto číslo představuje' },
              detail: { type: Type.STRING, description: 'Doplňující kontext (krátká věta)' },
            },
            propertyOrdering: ['value', 'label', 'detail'],
          },
          comparison: {
            type: Type.OBJECT,
            description: 'Porovnání dvou konkrétních stavů či variant (pro layout comparison).',
            properties: {
              leftTitle: { type: Type.STRING, description: 'Přesný název levé strany' },
              leftItems: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3-4 položky (v režimu ODRÁŽKY hesla o 3-6 slovech)',
              },
              rightTitle: { type: Type.STRING, description: 'Přesný název pravé strany' },
              rightItems: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3-4 položky (v režimu ODRÁŽKY hesla o 3-6 slovech)',
              },
            },
            propertyOrdering: ['leftTitle', 'leftItems', 'rightTitle', 'rightItems'],
          },
          timeline: {
            type: Type.ARRAY,
            description:
              '3 až 4 kroky (pro layout timeline). V režimu ODRÁŽKY má description POUZE 4-10 slov v heslovité formě!',
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING, description: 'Letopočet nebo fáze (např. "2020", "2021")' },
                title: { type: Type.STRING, description: 'Výstižný název milníku (2-4 slova)' },
                description: {
                  type: Type.STRING,
                  description:
                    'Popis milníku (V REŽIMU ODRÁŽKY/MINIMÁLNÍ POUZE 4 AŽ 10 SLOV! ŽÁDNÉ DLOUHÉ ODSTAVCE ANI SOUVĚTÍ!)',
                },
              },
              propertyOrdering: ['step', 'title', 'description'],
              required: ['step', 'title', 'description'],
            },
          },
          quote: {
            type: Type.OBJECT,
            description: 'Klíčový výrok nebo myšlenka (pro layout quote).',
            properties: {
              text: { type: Type.STRING, description: 'Samotný citát nebo silná myšlenka' },
              author: { type: Type.STRING, description: 'Autor citátu nebo kontext' },
            },
            propertyOrdering: ['text', 'author'],
          },
          imageCaption: {
            type: Type.STRING,
            description: 'Stručný český popisek obrázku.',
          },
          imageSearchQuery: {
            type: Type.STRING,
            description:
              'POVINNÉ PRO KAŽDÝ SLIDE: 2 až 4 konkrétní anglická klíčová slova fyzického produktu/zařízení/osoby/místa pro vyhledání fotky na webu (např. "Nothing Phone 1 transparent", "Nothing Ear 1 earbuds", "Tesla Model S Plaid", "Carl Pei Nothing founder", "Tesla Supercharger station"). VŽDY v angličtině, NIKDY abstraktní pojmy jako Philosophy/Design ani české věty!',
          },
          speakerNotes: {
            type: Type.STRING,
            description: 'Detailní projev pro prezentujícího (přirozený lidský přednes k tomuto slidu).',
          },
        },
        propertyOrdering: ['layout', 'title'],
        required: [
          'layout',
          'title',
          'subtitle',
          'bullets',
          'imageSearchQuery',
          'speakerNotes',
        ],
      },
    },
  },
  propertyOrdering: ['title', 'slides'],
  required: ['title', 'slides'],
};

// Seznam modelů k vyzkoušení s automatickým fallbackem
const CANDIDATE_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
];

async function generateWithRetryAndFallback(
  ai: GoogleGenAI,
  prompt: string
): Promise<string> {
  let lastError: any = null;

  for (const model of CANDIDATE_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`[FckPowerPoint] Generuji prezentaci s modelem: ${model} (pokus ${attempt})...`);
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseJsonSchema: presentationResponseSchema,
            temperature: 0.7,
          },
        });

        if (response.text) {
          console.log(`[FckPowerPoint] Model ${model} úspěšně vygeneroval prezentaci.`);
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        const rawMsg = err?.message || String(err);
        const isUnavailable =
          rawMsg.includes('503') ||
          rawMsg.includes('high demand') ||
          rawMsg.includes('UNAVAILABLE') ||
          rawMsg.includes('RESOURCE_EXHAUSTED') ||
          rawMsg.includes('429');

        console.warn(`[FckPowerPoint] Model ${model} (pokus ${attempt}) selhal:`, rawMsg);

        if (isUnavailable && attempt < 2) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }

        break;
      }
    }
  }

  // Zformátování srozumitelné chyby
  let cleanMsg = lastError?.message || 'Gemini API je dočasně nedostupné.';
  try {
    const parsedErr = JSON.parse(cleanMsg);
    if (parsedErr?.error?.message) {
      cleanMsg = parsedErr.error.message;
    }
  } catch {
    // Není JSON
  }

  if (
    cleanMsg.includes('503') ||
    cleanMsg.includes('high demand') ||
    cleanMsg.includes('UNAVAILABLE')
  ) {
    throw new Error(
      'Servery Google Gemini jsou momentálně přetíženy vysokou poptávkou (Chyba 503). Chvilku počkejte a zkuste to znovu – obvykle to odezní během několika sekund.'
    );
  }

  if (cleanMsg.includes('API_KEY_INVALID') || cleanMsg.includes('403')) {
    throw new Error(
      'Zadaný Gemini API klíč je neplatný. Zkontrolujte prosím svůj klíč v Nastavení (ikona ozubeného kola).'
    );
  }

  throw new Error(`Chyba Gemini API: ${cleanMsg}`);
}

// Pomocná funkce pro bezpečné zkrácení textu dle zvolené hustoty
function trimForDensity(text: string | undefined, maxWords: number): string {
  if (!text) return '';
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/);
  if (words.length <= maxWords) return trimmed;

  let result = '';
  // Pokud má text dřívější konec věty (tečka, vykřičník, otazník) v rozumném rozsahu, použijeme první větu
  const sentenceMatch = trimmed.match(/^([^.!?]+[.!?])/);
  if (sentenceMatch) {
    const firstSentence = sentenceMatch[1].trim();
    const sentWords = firstSentence.split(/\s+/);
    if (sentWords.length <= maxWords + 3) {
      result = firstSentence;
    }
  }

  if (!result) {
    result = words.slice(0, maxWords).join(' ') + '...';
  }

  // Zajištění, že neodřízneme napůl otevřené markdown **bold**
  const asterisksCount = (result.match(/\*\*/g) || []).length;
  if (asterisksCount % 2 !== 0) {
    result += '**';
  }

  return result;
}

// Normalizace a záchrana dat – ZAJIŠŤUJE, ŽE ŽÁDNÝ SLIDE NENÍ PRÁZDNÝ A TEXT ODPOVÍDÁ HUSTOTĚ
export function normalizeSlide(
  slideData: any,
  idx: number,
  totalSlides: number,
  topic: string,
  density: TextDensity = 'concise',
  userInput?: any
): SlideContent {
  let layout = slideData.layout || 'cards-grid';
  const isFirst = idx === 0;
  const isLast = idx === totalSlides - 1;

  // 1. ZÁKLADNÍ STRUKTURA: Slide 1 je VŽDY hero, poslední slide je VŽDY conclusion!
  if (isFirst) {
    layout = 'hero';
  } else if (isLast) {
    layout = 'conclusion';
  }

  const title =
    slideData.title ||
    (isFirst ? topic : isLast ? 'Závěr & Shrnutí' : `Slide ${idx + 1}`);

  // Subtitle trimming
  const maxSubtitleWords = density === 'bullets' ? 12 : density === 'concise' ? 20 : 35;
  const subtitle = trimForDensity(slideData.subtitle, maxSubtitleWords);

  // 2. Záchrana COMPARISON: nesmí mít prázdné sloupce
  let comparison = slideData.comparison;
  const maxCompWords = density === 'bullets' ? 7 : density === 'concise' ? 14 : 28;
  if (layout === 'comparison') {
    if (!comparison || !comparison.leftItems?.length || !comparison.rightItems?.length) {
      comparison = {
        leftTitle: comparison?.leftTitle && comparison.leftTitle !== 'Varianta A' ? comparison.leftTitle : `Původní stav`,
        leftItems: comparison?.leftItems?.length ? comparison.leftItems : [
          `Počáteční stav a zásadní výzvy projektu`,
          `Omezení původního technického řešení`,
          `Nutnost zásadního přehodnocení přístupu`,
        ],
        rightTitle: comparison?.rightTitle && comparison.rightTitle !== 'Varianta B' ? comparison.rightTitle : `Nová éra`,
        rightItems: comparison?.rightItems?.length ? comparison.rightItems : [
          `Kompletní přepracování klíčových systémů`,
          `Výrazný nárůst spokojenosti a výkonu`,
          `Dlouhodobý úspěch a obnova důvěry`,
        ],
      };
    }
    comparison = {
      ...comparison,
      leftItems: comparison.leftItems.map((item: string) => trimForDensity(item, maxCompWords)),
      rightItems: comparison.rightItems.map((item: string) => trimForDensity(item, maxCompWords)),
    };
  }

  // 3. Záchrana CARDS-GRID: nesmí být prázdné karty
  let cards = slideData.cards;
  const maxCardWords = density === 'bullets' ? 10 : density === 'concise' ? 20 : 35;
  if (layout === 'cards-grid') {
    if (!cards || cards.length === 0) {
      if (slideData.bullets?.length >= 2) {
        cards = slideData.bullets.map((b: string, bIdx: number) => ({
          title: `Klíčový bod ${bIdx + 1}`,
          text: b,
          icon: 'Sparkles',
        }));
      } else {
        cards = [
          {
            title: 'Hlavní pilíř',
            text: `Zásadní inovace a přístup, který definuje téma "${topic}".`,
            icon: 'Target',
          },
          {
            title: 'Technické provedení',
            text: 'Pokročilá implementace zaměřená na stabilitu a zážitek.',
            icon: 'Cpu',
          },
          {
            title: 'Dopad v praxi',
            text: 'Reálné výsledky přinášející hmatatelnou změnu na trhu.',
            icon: 'Rocket',
          },
        ];
      }
    }
    cards = cards.map((c: any) => ({
      ...c,
      text: trimForDensity(c.text, maxCardWords),
    }));
  }

  // 4. Záchrana TIMELINE
  let timeline = slideData.timeline;
  const maxTimelineWords = density === 'bullets' ? 10 : density === 'concise' ? 20 : 35;
  if (layout === 'timeline') {
    if (!timeline || timeline.length === 0) {
      timeline = [
        { step: 'Fáze 1', title: 'Počátek a koncept', description: 'Formování prvních myšlenek a cílů.' },
        { step: 'Fáze 2', title: 'Kritický zlom', description: 'Překonání překážek a změna přístupu.' },
        { step: 'Fáze 3', title: 'Triumf a expanze', description: 'Dosažení plného potenciálu a úspěchu.' },
      ];
    }
    timeline = timeline.map((t: any) => ({
      ...t,
      description: trimForDensity(t.description, maxTimelineWords),
    }));
  }

  // 5. Záchrana BIG-STAT
  let stat = slideData.stat;
  if (layout === 'big-stat') {
    if (!stat || !stat.value) {
      stat = {
        value: '95 %',
        label: 'Míra pozitivního hodnocení',
        detail: `Dosaženo v rámci projektu ${topic}.`,
      };
    }
  }

  // 6. Záchrana a normalizace BULLETS pro bullet-list, split-image i conclusion
  const maxBulletWords = density === 'bullets' ? 10 : density === 'concise' ? 20 : 35;
  let bullets = slideData.bullets;
  if (!bullets || bullets.length === 0) {
    if (cards && cards.length > 0) {
      bullets = cards.map((c: any) => `${c.title}: ${c.text}`);
    } else if (timeline && timeline.length > 0) {
      bullets = timeline.map((t: any) => `${t.step} (${t.title}): ${t.description}`);
    } else {
      bullets = [
        `Klíčový aspekt tématu "${title}" a jeho reálné dopady v praxi.`,
        `Technické provedení přinášející zásadní technologický posun.`,
        `Strategický význam a ověřené výsledky v rámci ${topic}.`,
      ];
    }
  }
  bullets = bullets.map((b: string) => trimForDensity(b, maxBulletWords));

  // 7. Obrázek a zachování rozvržení
  let imageToUse = userInput?.imageUrl || slideData.imageUrl;
  if (!isFirst && !isLast) {
    if (userInput?.imageUrl) {
      // Uživatel manuálně nahrál obrázek pro tento slide
      layout = 'split-image';
    } else if (layout === 'split-image' && !imageToUse) {
      // Pokud Gemini chtělo split-image, ale pro daný slide není obrázek, převedeme na čistý layout bez prázdného rámu
      if (cards && cards.length >= 2) {
        layout = 'cards-grid';
      } else {
        layout = 'bullet-list';
      }
    }
  }

  return {
    id: `slide_${Date.now()}_${idx}`,
    layout,
    title,
    subtitle,
    bullets,
    cards,
    stat,
    comparison,
    timeline,
    quote: slideData.quote,
    imageUrl: imageToUse,
    imageCaption: slideData.imageCaption,
    imageSearchQuery: slideData.imageSearchQuery,
    speakerNotes: slideData.speakerNotes || `Na tomto slidu vysvětlete kontext "${title}" a zdůrazněte klíčová fakta.`,
  };
}

export async function generatePresentationContent(
  req: GeneratePresentationRequest,
  apiKeyOverride?: string
): Promise<Presentation> {
  const apiKey = apiKeyOverride || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Chybí Gemini API klíč. Zadejte ho v nastavení aplikace (ikona ozubeného kola vpravo nahoře) nebo do proměnné GEMINI_API_KEY.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const density = req.textDensity || 'concise';

  let densityInstruction = '';
  let densitySummaryName = '';

  if (density === 'bullets') {
    densitySummaryName = 'ODRÁŽKY (BULLETS) – STRIKTNĚ MINIMÁLNÍ TEXT';
    densityInstruction = `
- POŽADOVANÝ STYL TEXTU: ODRÁŽKY (BULLETS) – STRIKTNĚ MINIMÁLNÍ TEXT:
  Tato prezentace slouží jako vizuální tahák pro živého řečníka s mikrofonem. Divák na plátně NESMÍ číst dlouhé odstavce ani souvětí!
  * Nadpisy: Stručné a úderné (2 až 5 slov).
  * Podtituly: Max 1 krátká věta (do 8-10 slov).
  * Odrážky (bullets): Každá odrážka má POUZE 4 AŽ 10 SLOV! Heslovitá forma začínající tučně klíčovým faktem (např. "**7 mil. $:** Počáteční investice od tvůrce iPodu."). ŽÁDNÁ složitá souvětí!
  * Karty (cards): Text karty má POUZE 5 AŽ 10 SLOV! (např. "**Výkon:** Zrychlení z 0 na 100 za 2,1 s.").
  * Časová osa (timeline): Popis milníku (description) má POUZE 4 AŽ 10 SLOV! (např. "**Start:** Založení v Londýně a investice 7 mil. $."). NIKDY nepiš dlouhý odstavec!
  * Porovnání (comparison): Každá položka má POUZE 2 AŽ 6 SLOV!
  * Podrobný výklad a vysvětlení uveď VÝHRADNĚ do pole "speakerNotes"!`;
  } else if (density === 'detailed') {
    densitySummaryName = 'DETAILNÍ (DETAILED) – HLOUBKOVÁ ANALÝZA';
    densityInstruction = `
- POŽADOVANÝ STYL TEXTU: DETAILNÍ (DETAILED) – HLOUBKOVÁ ANALÝZA:
  Hluboký, analytický a informačně bohatý rozbor pro samostudium. Doplň maximální množství konkrétních faktů, reálných čísel, technických specifikací, souvislostí a letopočtů. Každý bod, karta či srovnání musí obsahovat 2 až 3 bohaté věty (25-40 slov).`;
  } else {
    densitySummaryName = 'STRUČNĚ (CONCISE) – VYVÁŽENÝ STYL';
    densityInstruction = `
- POŽADOVANÝ STYL TEXTU: STRUČNĚ (CONCISE) – VYVÁŽENÝ STYL:
  Vyvážený, minimalistický a vycizelovaný obsah. Každá karta, bod nebo milník obsahuje 1 až 2 precizní a elegantní věty (10-18 slov) bez zbytečné vaty. Přímé, srozumitelné a k věci.`;
  }

  const systemPrompt = `Jsi elitní tvůrce profesionálních prezentací s hlubokými znalostmi historie, technologií, vědy, popkultury a byznysu.
Tvým úkolem je vytvořit prezentaci pro aplikaci FckPowerPoint, která překonává běžné nudné prezentace a PowerPoint stereotypy.

KLÍČOVÁ PRAVIDLA PRO OBSAH:
1. AUTENTICKÁ FAKTA, ČÍSLA A SPECIFIKACE:
   - ZÁKAZ PRÁZDNÉHO BALASTU: Žádné klišé typu "otevírá nové možnosti", "je to důležitý milník" nebo "má mnoho výhod".
   - Piš reálná fakta, konkrétní jména, názvy modelů, verzí, technologií a přesná čísla (např. u Tesly: gigafactory Berlín/Texas, 4680 články, Plaid 1020 hp, 250 kW V3 Superchargery, HW4; u Cyberpunku: REDengine, patch 2.0, Phantom Liberty, Keanu Reeves, 30+ mil. kopií; u Nothing: Carl Pei, Teenage Engineering, Glyph LED diody, transparentní plast).
   - ZÁKAZ OPAKUJÍCÍCH SE NÁZVŮ: Každý slide i karta MUSÍ mít unikátní název! NIKDY nepoužívej generické nadpisy jako "Klíčové faktory", "Hlavní pilíře", "Výzvy a příležitosti" či "Přehled".

2. PESTRÝ NARATIVNÍ OBLOUK A STRUKTURA SLIDŮ:
   - Slide 1 (první slide): VŽDY rozvržení "hero" (titulní slide s velkým reprezentativním názvem a podtitulem).
   - Poslední slide: VŽDY rozvržení "conclusion" (závěrečné shrnutí se 3 klíčovými myšlenkami v odrážkách a poděkováním).
   - Vnitřní slidy (mezi prvním a posledním): Pestře střídej layouty! U 6-8 slidů zařaď:
     * 2 až 3 slidy typu "split-image" (klíčové fyzické produkty, hardware, významné osobnosti s fotografií)
     * 1x "timeline" (časová osa, klíčové milníky a historický vývoj)
     * 1x "cards-grid" (3-4 karty s klíčovými pilíři nebo funkcemi)
     * 1x "big-stat" nebo "comparison" (výrazná statistika nebo srovnání)

3. HLEDÁNÍ FOTOGRAFIÍ NA WEBU ("imageSearchQuery"):
   - POVINNÉ PRO KAŽDÝ SLIDE!
   - Uveď 2 až 4 konkrétní ANGLICKÁ klíčová slova fyzického produktu, zařízení, osobnosti nebo místa (např. "Nothing Phone 1 transparent", "Nothing Ear 1 earbuds", "Tesla Model S Plaid", "Carl Pei founder", "Tesla Supercharger station").
   - ZÁKAZ českých slov a zákaz abstraktních pojmů jako "Philosophy", "Design" či "History"!

4. POVINNÉ VYPLNĚNÍ PRVKŮ DLE LAYOUTU:
   - Pokud je layout "split-image": VŽDY vyplň "imageSearchQuery", 3-4 odrážky v "bullets" a "imageCaption".
   - Pokud je layout "comparison": detailně vyplň obě strany ("leftTitle", "leftItems" 3-4 body a "rightTitle", "rightItems" 3-4 body).
   - Pokud je layout "cards-grid": vytvoř 3 nebo 4 karty s ikonami.
   - Pokud je layout "timeline": vytvoř 3 až 4 konkrétní milníky (letopočet / fáze).
   - Pokud je layout "big-stat": uveď silné konkrétní číslo s popiskem.
   - Pokud je layout "bullet-list": vytvoř 3-4 silné odrážky.

${densityInstruction}

5. STRUKTURA A JAZYK:
   - Slide 1: MUSÍ být "hero".
   - Poslední slide: MUSÍ být "conclusion".
   - Jazyk obsahu prezentace: ČEŠTINA (kromě "imageSearchQuery", které je v angličtině).
   - Pro KAŽDÝ slide vytvoř užitečné "speakerNotes" (přirozený, detailní a lidský projev pro řečníka).
`;

  let userPrompt = '';

  if (req.mode === 'fsd') {
    userPrompt = `REŽIM FSD (Full Self-Driving):
Téma: "${req.topic}"
Požadovaný počet slidů: přesně ${req.slideCount}
${req.context ? `Doplňující kontext od uživatele: "${req.context}"` : ''}

Vytvoř ucelenou a fascinující prezentaci o přesně ${req.slideCount} slidech.

KRITICKY DŮLEŽITÉ PRAVIDLO PRO TUTO GENERACI:
Uživatel zvolil hustotu textu: "${densitySummaryName}".
${density === 'bullets' ? 'POZOR: Každá odrážka, karta i časová osa MUSÍ být v heslovité formě o POUZE 4-10 slovech! ŽÁDNÉ dlouhé odstavce ani souvětí na slidech!' : ''}
Každý slide musí mít unikátní název a povinné anglické "imageSearchQuery" pro reálný produkt/objekt.`;
  } else {
    // Autopilot mode
    const slidesDetails = req.slidesInput
      ?.map((s, idx) => {
        return `Slide ${idx + 1}:
- Požadovaný název/téma: ${s.title || 'Automaticky dle tématu'}
- Obsah a poznámky od uživatele: ${s.notes || 'Doplň dle tématu'}
${s.layout ? `- Preferovaný layout: ${s.layout}` : ''}
${s.imageUrl ? `- Uživatel nahrál obrázek (preferuj layout split-image)` : ''}`;
      })
      .join('\n\n');

    userPrompt = `REŽIM AUTOPILOT:
Téma prezentace: "${req.topic}"
Celkový počet slidů: ${req.slideCount}

Podklady uživatele:
${slidesDetails}

KRITICKY DŮLEŽITÉ PRAVIDLO PRO TUTO GENERACI:
Uživatel zvolil hustotu textu: "${densitySummaryName}".
${density === 'bullets' ? 'POZOR: Každá odrážka, karta i časová osa MUSÍ být v heslovité formě o POUZE 4-10 slovech! ŽÁDNÉ dlouhé odstavce ani souvětí na slidech!' : ''}
Respektuj poznámky uživatele pro každý slide. Každý slide musí mít unikátní název a povinné anglické "imageSearchQuery" pro reálný produkt/objekt.`;
  }

  const generatedJsonText = await generateWithRetryAndFallback(
    ai,
    `${systemPrompt}\n\n${userPrompt}`
  );

  const parsed = JSON.parse(generatedJsonText);

  const rawSlides = parsed.slides || [];
  const totalSlides = rawSlides.length;

  // Namapovat na formát Presentation, stáhnout kvalitní webové obrázky a znormalizovat každý slide
  const slides: SlideContent[] = await Promise.all(
    rawSlides.map(async (slideData: any, idx: number) => {
      const isFirst = idx === 0;
      const isLast = idx === totalSlides - 1;

      let requestedLayout = slideData.layout;
      if (isFirst) requestedLayout = 'hero';
      else if (isLast) requestedLayout = 'conclusion';

      const userInput = req.slidesInput?.[idx];
      let imageUrl = userInput?.imageUrl;

      // Webový obrázek stahujeme POUZE pro vnitřní slidy, které jsou zamýšleny jako split-image
      if (!imageUrl && requestedLayout === 'split-image' && !isFirst && !isLast) {
        try {
          const webImg = await fetchHighResWebImage(
            slideData.imageSearchQuery,
            slideData.title,
            req.topic
          );
          if (webImg) {
            imageUrl = webImg;
          }
        } catch (e) {
          console.warn(`[Gemini] Chyba při stahování webového obrázku pro "${slideData.title}":`, e);
        }
      }

      return normalizeSlide(
        { ...slideData, layout: requestedLayout, imageUrl },
        idx,
        totalSlides,
        req.topic,
        density,
        userInput
      );
    })
  );

  const presentation: Presentation = {
    id: `pres_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
    title: parsed.title || req.topic,
    topic: req.topic,
    mode: req.mode,
    theme: req.theme,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    slides,
  };

  return presentation;
}

/**
 * Převede surové chyby z Gemini API na přehledná hlášení v češtině,
 * včetně informací o obnovení limitů u chyb 429 RESOURCE_EXHAUSTED.
 */
export function formatGeminiError(error: any): string {
  let message =
    error?.message ||
    (typeof error === 'string' ? error : 'Nastala neočekávaná chyba při komunikaci s Gemini API.');

  // Pokud je message serializovaný JSON z Google API
  try {
    const parsed = JSON.parse(message);
    if (parsed?.error?.message) {
      message = parsed.error.message;
    }
  } catch {}

  const lower = message.toLowerCase();

  // Vyčerpání kvóty / limitu (429 RESOURCE_EXHAUSTED)
  if (
    lower.includes('resource_exhausted') ||
    lower.includes('quota exceeded') ||
    lower.includes('429') ||
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('quota metric')
  ) {
    return `Byl vyčerpán bezplatný limit (kvóta) Gemini API (chyba 429 RESOURCE_EXHAUSTED).

• Minutový limit (15 dotazů / min): Obnoví se automaticky během 1 až 2 minut.
• Denní limit (1 500 dotazů / den): Obnovuje se každý den o půlnoci PST (v 9:00 ráno našeho času CEST).

Tip: Pokud potřebujete generovat ihned bez čekání, můžete použít vlastní Gemini API klíč z Google AI Studio.`;
  }

  // Přetížení serverů Google (503 UNAVAILABLE)
  if (
    lower.includes('503') ||
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('overloaded')
  ) {
    return 'Servery Google Gemini jsou momentálně přetíženy vysokou celosvětovou poptávkou (Chyba 503). Chvilku počkejte a zkuste to znovu.';
  }

  // Neplatný API klíč
  if (
    lower.includes('api_key_invalid') ||
    lower.includes('invalid api key') ||
    lower.includes('api key not valid')
  ) {
    return 'Zadaný Gemini API klíč je neplatný nebo expiroval. Zkontrolujte prosím svůj klíč v Google AI Studio.';
  }

  return message;
}
