import { GoogleGenAI, Type } from '@google/genai';
import { GeneratePresentationRequest, Presentation, SlideContent } from '@/types/presentation';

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
            description: 'Vhodné rozvržení pro tento slide.',
          },
          title: {
            type: Type.STRING,
            description: 'Stručný, úderný nadpis slidu.',
          },
          subtitle: {
            type: Type.STRING,
            description: 'Doplňující podtitul rozvíjející hlavní myšlenku slidu.',
          },
          bullets: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 až 4 informačně bohaté odrážky s fakty, argumenty a souvislostmi (každá odrážka má 1-2 věty).',
          },
          cards: {
            type: Type.ARRAY,
            description: '3 až 4 karty s klíčovými koncepty (pro layout cards-grid).',
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'Konkrétní název karty' },
                text: { type: Type.STRING, description: 'Informačně bohatý popis (2 až 3 věty s reálnými fakty a vysvětlením)' },
                icon: { type: Type.STRING, description: 'Lucide ikona (např. Sparkles, Zap, Shield, Cpu, Target, Rocket, Lightbulb, Gamepad2, Award, Flame)' },
              },
              propertyOrdering: ['title', 'text', 'icon'],
            },
          },
          stat: {
            type: Type.OBJECT,
            description: 'Výrazná statistika (pro layout big-stat).',
            properties: {
              value: { type: Type.STRING, description: 'Konkrétní hodnota (např. "30+ mil.", "86 %", "300 mil. $")' },
              label: { type: Type.STRING, description: 'Co přesně toto číslo představuje' },
              detail: { type: Type.STRING, description: 'Doplňující kontext, zdroj nebo historické srovnání' },
            },
            propertyOrdering: ['value', 'label', 'detail'],
          },
          comparison: {
            type: Type.OBJECT,
            description: 'Porovnání dvou konkrétních stavů či variant (pro layout comparison).',
            properties: {
              leftTitle: { type: Type.STRING, description: 'Přesný název levé strany (např. "Původní vydání 2020", "Minulost", "Tradiční přístup")' },
              leftItems: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Alespoň 3-4 detailní položky popisující levou stranu' },
              rightTitle: { type: Type.STRING, description: 'Přesný název pravé strany (např. "Update 2.0 & Dnešek", "Budoucnost", "Inovativní přístup")' },
              rightItems: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Alespoň 3-4 detailní položky popisující pravou stranu' },
            },
            propertyOrdering: ['leftTitle', 'leftItems', 'rightTitle', 'rightItems'],
          },
          timeline: {
            type: Type.ARRAY,
            description: 'Kroky procesu nebo časová osa (pro layout timeline, 3 až 4 položky).',
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING, description: 'Letopočet, fáze nebo krok (např. "2020", "Fáze 1", "2023")' },
                title: { type: Type.STRING, description: 'Výstižný název milníku' },
                description: { type: Type.STRING, description: 'Podrobný popis toho, co se stalo a proč na tom záleželo (1-2 věty)' },
              },
              propertyOrdering: ['step', 'title', 'description'],
            },
          },
          quote: {
            type: Type.OBJECT,
            description: 'Klíčový výrok nebo myšlenka (pro layout quote).',
            properties: {
              text: { type: Type.STRING, description: 'Samotný citát nebo silná myšlenka' },
              author: { type: Type.STRING, description: 'Autor citátu nebo kontext (kdo to řekl a proč)' },
            },
            propertyOrdering: ['text', 'author'],
          },
          imageCaption: {
            type: Type.STRING,
            description: 'Popisek obrázku.',
          },
          speakerNotes: {
            type: Type.STRING,
            description: 'Detailní projev pro prezentujícího (několik vět, co přesně má publiku u tohoto slidu říkat).',
          },
        },
        propertyOrdering: ['layout', 'title'],
      },
    },
  },
  propertyOrdering: ['title', 'slides'],
};

// Seznam modelů k vyzkoušení s automatickým fallbackem
const CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-3.8-flash',
  'gemini-1.5-flash',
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

// Normalizace a záchrana dat – ZAJIŠŤUJE, ŽE ŽÁDNÝ SLIDE NENÍ NIKDY PRÁZDNÝ
function normalizeSlide(slideData: any, idx: number, topic: string, userInput?: any): SlideContent {
  let layout = slideData.layout || 'cards-grid';
  const title = slideData.title || `Slide ${idx + 1}`;
  const subtitle = slideData.subtitle || '';

  // 1. Záchrana COMPARISON: nesmí mít prázdné sloupce
  let comparison = slideData.comparison;
  if (layout === 'comparison') {
    if (!comparison || !comparison.leftItems?.length || !comparison.rightItems?.length) {
      comparison = {
        leftTitle: comparison?.leftTitle && comparison.leftTitle !== 'Varianta A' ? comparison.leftTitle : `Minulost / Původní stav`,
        leftItems: comparison?.leftItems?.length ? comparison.leftItems : [
          `Počáteční stav a zásadní výzvy, kterým projekt čelil`,
          `Omezení původního technického řešení a slabiny v implementaci`,
          `Negativní reakce a nutnost zásadního přehodnocení strategie`,
        ],
        rightTitle: comparison?.rightTitle && comparison.rightTitle !== 'Varianta B' ? comparison.rightTitle : `Současnost / Nová éra`,
        rightItems: comparison?.rightItems?.length ? comparison.rightItems : [
          `Kompletní přepracování klíčových systémů a mechanik`,
          `Výrazný nárůst spokojenosti, stability a výkonu`,
          `Dlouhodobý úspěch a obnova důvěry u publika a kritiků`,
        ],
      };
    }
  }

  // 2. Záchrana CARDS-GRID: nesmí být prázdné karty
  let cards = slideData.cards;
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
            text: `Zásadní inovace a přístup, který definuje celé téma "${topic}".`,
            icon: 'Target',
          },
          {
            title: 'Technické provedení',
            text: 'Pokročilá implementace zaměřená na maximální stabilitu, kvalitu a uživatelský zážitek.',
            icon: 'Cpu',
          },
          {
            title: 'Dopad v praxi',
            text: 'Reálné výsledky, které přinesly hmatatelnou změnu a uznání v oboru.',
            icon: 'Rocket',
          },
        ];
      }
    }
  }

  // 3. Záchrana TIMELINE
  let timeline = slideData.timeline;
  if (layout === 'timeline') {
    if (!timeline || timeline.length === 0) {
      timeline = [
        { step: 'Fáze 1', title: 'Počátek a koncept', description: 'Formování prvních myšlenek, stanovení cílů a výchozí architektura.' },
        { step: 'Fáze 2', title: 'Kritický zlom', description: 'Překonání hlavních překážek, zásadní opravy a změna přístupu.' },
        { step: 'Fáze 3', title: 'Triumf a expanze', description: 'Dosažení plného potenciálu a potvrzení úspěchu v měřítku celého trhu.' },
      ];
    }
  }

  // 4. Záchrana BIG-STAT
  let stat = slideData.stat;
  if (layout === 'big-stat') {
    if (!stat || !stat.value) {
      stat = {
        value: '95 %',
        label: 'Míra pozitivního hodnocení',
        detail: `Dosaženo po zásadních vylepšeních v rámci projektu ${topic}.`,
      };
    }
  }

  // 5. Záchrana BULLETS pro bullet-list a split-image
  let bullets = slideData.bullets;
  if (layout === 'bullet-list' || layout === 'split-image' || layout === 'conclusion') {
    if (!bullets || bullets.length === 0) {
      bullets = [
        `Zásadní strategický posun, který vedl k celkové transformaci a úspěchu.`,
        `Důraz na detail, hloubku a respektování potřeb komunity a uživatelů.`,
        `Klíčové poučení pro budoucí projekty a demonstrace síly vytrvalosti.`,
      ];
    }
  }

  const imageToUse = userInput?.imageUrl;
  if (imageToUse && layout !== 'split-image') {
    layout = 'split-image';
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
    speakerNotes: slideData.speakerNotes || `Na tomto slidu podrobně vysvětlete kontext "${title}" a zdůrazněte klíčová fakta.`,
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

  const systemPrompt = `Jsi elitní tvůrce profesionálních prezentací s hlubokými znalostmi historie, technologií, popkultury a byznysu.
Tvým úkolem je vytvořit prezentaci pro aplikaci FckPowerPoint, která překonává běžné nudné prezentace.

KLÍČOVÁ PRAVIDLA PRO OBSAH (DŮLEŽITÉ):
1. PREZENTACE MUSÍ BÝT INFORMAČNĚ BOHATÁ, FAKTICKÁ A SMYSLUPLNÁ!
   - Žádný generický balast, žádné prázdné věty typu "je to důležité" nebo "má to mnoho výhod".
   - Piš reálná fakta, konkrétní názvy (např. u Cyberpunk 2077: patch 1.5 a 2.0, DLC Phantom Liberty, Idris Elba, anime Edgerunners, REDengine vs Unreal Engine, Keanu Reeves/Johnny Silverhand, CD Projekt RED).
2. KAŽDÝ SLIDE MUSÍ BÝT PLNĚ VYPLNĚN:
   - Pokud je layout "comparison", MUSÍŠ VŽDY detailně vyplnit obě strany ("leftTitle", "leftItems" se 3-4 konkrétními body a "rightTitle", "rightItems" se 3-4 konkrétními body). NIKDY nenechávej prázdné sloupce ani názvy "Varianta A"!
   - Pokud je layout "cards-grid", MUSÍŠ vytvořit 3 nebo 4 karty, kde každá karta má silný název a 2-3 věty nabité reálnými informacemi.
   - Pokud je layout "timeline", MUSÍŠ uvést 3 až 4 konkrétní milníky (např. reálné letopočty či fáze) s detailním vysvětlením.
   - Pokud je layout "big-stat", uveď reálné ohromující číslo (např. prodeje, rozpočet, procenta) a vysvětli jeho dopad.
   - Pokud je layout "bullet-list" nebo "split-image", vytvoř 3-4 detailní, konkrétní odrážky.
3. PRVNÍ SLIDE MUSÍ BÝT "hero" (úderný název a 2 věty silného podtitulu).
4. POSLEDNÍ SLIDE MUSÍ BÝT "conclusion" (3 klíčové myšlenky, které si má publikum odnést).
5. VŠE GENERUJ V ČEŠTINĚ s vytříbeným stylem.
6. Pro KAŽDÝ slide vytvoř užitečné "speakerNotes" (přesný projev pro řečníka).
`;

  let userPrompt = '';

  if (req.mode === 'fsd') {
    userPrompt = `REŽIM FSD (Full Self-Driving):
Téma: "${req.topic}"
Požadovaný počet slidů: přesně ${req.slideCount}
${req.context ? `Doplňující kontext a požadavky od uživatele: "${req.context}"` : ''}

Vytvoř ucelenou, detailní a fascinující prezentaci o přesně ${req.slideCount} slidech. Dbej na to, aby byl každý slide plný reálných informací a měl kompletně vyplněné všechny prvky daného layoutu.`;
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

Uživatel si pro jednotlivé slidy připravil následující podklady a poznámky:
${slidesDetails}

Tvým úkolem je rozvinout tyto body do hloubky, doplnit reálná fakta, souvislosti a vytvořit špičkově strukturovanou prezentaci. Přesně respektuj zadané téma a poznámky uživatele pro každý slide! Pokud je u slidu nahrán obrázek, nastav layout na "split-image".`;
  }

  const generatedJsonText = await generateWithRetryAndFallback(
    ai,
    `${systemPrompt}\n\n${userPrompt}`
  );

  const parsed = JSON.parse(generatedJsonText);

  // Namapovat na formát Presentation a znormalizovat každý slide
  const slides: SlideContent[] = (parsed.slides || []).map((slideData: any, idx: number) => {
    const userInput = req.slidesInput?.[idx];
    return normalizeSlide(slideData, idx, req.topic, userInput);
  });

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
