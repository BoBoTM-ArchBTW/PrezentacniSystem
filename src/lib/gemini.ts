import { GoogleGenAI, Type } from '@google/genai';
import { GeneratePresentationRequest, Presentation, SlideContent } from '@/types/presentation';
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
            description: 'Vhodné rozvržení pro tento slide.',
          },
          title: {
            type: Type.STRING,
            description: 'Stručný, úderný a konkrétní nadpis slidu (žádné vágní generické fráze).',
          },
          subtitle: {
            type: Type.STRING,
            description: 'Doplňující podtitul rozvíjející hlavní myšlenku slidu.',
          },
          bullets: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'POVINNÉ pro bullet-list, split-image i conclusion: 3 až 4 informačně bohaté odrážky s reálnými fakty a souvislostmi (1-2 věty na odrážku). NIKDY nenechávej prázdné!',
          },
          cards: {
            type: Type.ARRAY,
            description: '3 až 4 karty s klíčovými koncepty (pro layout cards-grid).',
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'Konkrétní název karty' },
                text: { type: Type.STRING, description: 'Informačně bohatý popis s reálnými fakty a vysvětlením' },
                icon: { type: Type.STRING, description: 'Lucide ikona (např. Sparkles, Zap, Shield, Cpu, Target, Rocket, Lightbulb, Gamepad2, Award, Flame, Battery, Globe, Car, BarChart)' },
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
                description: { type: Type.STRING, description: 'Podrobný popis toho, co se stalo a proč na tom záleželo' },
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
          imageSearchQuery: {
            type: Type.STRING,
            description: 'POVINNÉ pro layout split-image: 2 až 4 klíčová slova v angličtině pro vyhledání reálné fotografie na webu (např. "Nothing Ear 1", "Nothing Phone", "Tesla Model S Plaid", "Tesla Supercharger stall", "Cyberpunk 2077 Night City", "Carl Pei Nothing"). VŽDY konkrétní anglické podstatné jméno/produkt, NIKDY celé české věty!',
          },
          speakerNotes: {
            type: Type.STRING,
            description: 'Detailní projev pro prezentujícího (přirozený lidský přednes k tomuto slidu).',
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
        subtitle ? subtitle : `Klíčový aspekt tématu "${title}" a jeho reálné dopady v praxi.`,
        `Technické a designové provedení přinášející zásadní posun v rámci tématu "${title}".`,
        `Strategický význam, ověřené výsledky a přínos pro celkový kontext ${topic}.`,
      ];
    }
  }

  const imageToUse = userInput?.imageUrl || slideData.imageUrl;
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
    imageSearchQuery: slideData.imageSearchQuery,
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

  let densityInstruction = '';
  if (req.textDensity === 'bullets') {
    densityInstruction = `
- POŽADOVANÝ STYL TEXTU: ODRÁŽKY (BULLETS)
  Všechny informace formuluj jako úderné, přehledné odrážky a stručné body s tučně zvýrazněnými klíčovými pojmy na začátku každého bodu. Žádné dlouhé bloky textu, pouze čisté, výstižné a snadno čitelné body určené pro prezentaci s živým mluveným slovem.`;
  } else if (req.textDensity === 'detailed') {
    densityInstruction = `
- POŽADOVANÝ STYL TEXTU: DETAILNÍ (DETAILED)
  Hluboký, analytický a informačně bohatý rozbor. Doplň maximální množství konkrétních faktů, reálných čísel, technických specifikací, souvislostí a letopočtů. Každý bod, karta či srovnání musí jít do hloubky a přinést ucelený, lidský a expertní vhled, žádné povrchní fráze ani obecnosti.`;
  } else {
    // 'concise' default
    densityInstruction = `
- POŽADOVANÝ STYL TEXTU: STRUČNĚ (CONCISE)
  Vyvážený, minimalistický a vycizelovaný obsah. Každá karta, bod nebo odstavec obsahuje 1 až 2 precizní a elegantní věty bez zbytečných slov. Přímé, srozumitelné a k věci.`;
  }

  const systemPrompt = `Jsi elitní tvůrce profesionálních prezentací s hlubokými znalostmi historie, technologií, vědy, popkultury a byznysu.
Tvým úkolem je vytvořit prezentaci pro aplikaci FckPowerPoint, která překonává běžné nudné prezentace a PowerPoint stereotypy.

KLÍČOVÁ PRAVIDLA PRO OBSAH (DŮLEŽITÉ):
1. PREZENTACE MUSÍ BÝT LIDSKÁ, INFORMAČNĚ BOHATÁ A FAKTICKÁ:
   - ZÁKAZ GENERICKÉHO BALASTU: Žádné prázdné věty typu "je to důležitý milník", "má to mnoho výhod" nebo "otevírá nové možnosti".
   - Piš reálná fakta, konkrétní jména, názvy modelů, verzí, technologií a přesná čísla (např. u Tesly: gigafactory v Texasu a Berlíně, 4680 bateriové články, Cybertruck, Plaid trojmotorový pohon, 250 kW V3 Superchargery, Dojo superpočítač, HW4; u Cyberpunku: REDengine, patch 2.0, Phantom Liberty, Keanu Reeves, 30+ mil. prodaných kopií, anime Edgerunners na Netflixu).
   - ZÁKAZ OPAKUJÍCÍCH SE NÁZVŮ: Každý slide i karta MUSÍ mít unikátní a originální název! NIKDY nepoužívej vágní generické nadpisy jako "Klíčové faktory", "Hlavní pilíře", "Výzvy a příležitosti", "Technologické inovace" či "Přehled".

2. PESTRÝ NARATIVNÍ OBLOUK (ZVLÁŠTĚ U 6 AŽ 12 SLIDŮ):
   - Uveď publikum do děje, ukaž dramatický vývoj (např. Počátky a radikální vize -> Technické překážky -> Zlomový moment -> Tržní dominance a čísla -> Odvrácená strana / Kontroverze -> Budoucí horizont).
   - RŮZNORODÉ ROZVRŽENÍ: Pravidelně střídej layouty (hero, split-image, cards-grid, big-stat, comparison, timeline, quote, bullet-list, conclusion). U prezentace s 6+ slidy zařaď alespoň 2 až 3 slidy typu "split-image"!
   - U každého slidu typu "split-image" (a u dalších vizuálních témat) VŽDY uveď "imageSearchQuery" v angličtině (např. "Tesla Model S Plaid interior", "Tesla Supercharger station", "Cyberpunk 2077 Night City skyline", "Quantum computer processor").

3. KAŽDÝ SLIDE MUSÍ BÝT PLNĚ A KVALITNĚ VYPLNĚN:
   - Pokud je layout "split-image", MUSÍŠ VŽDY:
     a) Vyplnit pole "imageSearchQuery" s 2 až 4 konkrétními anglickými klíčovými slovy (např. "Nothing Ear 1", "Nothing Phone", "Tesla Model S Plaid", "Tesla Supercharger stall", "Cyberpunk 2077 Night City", "Carl Pei Nothing"). NIKDY nezadávej dlouhé české věty do hledání obrázků!
     b) Vyplnit pole "bullets" se 3 až 4 konkrétními odrážkami nabitými reálnými fakty (každá odrážka má 1-2 věty). NIKDY nenechávej odrážky prázdné!
     c) Vyplnit pole "imageCaption" se stručným českým popiskem obrázku.
   - Pokud je layout "comparison", MUSÍŠ VŽDY detailně vyplnit obě strany ("leftTitle", "leftItems" se 3-4 konkrétními body a "rightTitle", "rightItems" se 3-4 konkrétními body). NIKDY nenechávej prázdné sloupce ani generické názvy "Varianta A"!
   - Pokud je layout "cards-grid", vytvoř 3 nebo 4 karty, kde každá karta má silný název a podrobný text.
   - Pokud je layout "timeline", uveď 3 až 4 konkrétní milníky (např. reálné letopočty či fáze).
   - Pokud je layout "big-stat", uveď reálné ohromující číslo a přesně popiš jeho kontext.
   - Pokud je layout "bullet-list", vytvoř 3-4 silné informačně bohaté odrážky.

${densityInstruction}

4. STRUKTURA A JAZYK:
   - Slide 1: MUSÍ být "hero" (úderný název a 2 věty silného podtitulu).
   - Poslední slide: MUSÍ být "conclusion" (3 klíčové myšlenky a shrnutí).
   - Jazyk obsahu prezentace: ČEŠTINA (kromě "imageSearchQuery", které je v angličtině).
   - Pro KAŽDÝ slide vytvoř užitečné "speakerNotes" (přesný, přirozený a lidský projev pro řečníka).
`;

  let userPrompt = '';

  if (req.mode === 'fsd') {
    userPrompt = `REŽIM FSD (Full Self-Driving):
Téma: "${req.topic}"
Požadovaný počet slidů: přesně ${req.slideCount}
${req.context ? `Doplňující kontext a požadavky od uživatele: "${req.context}"` : ''}

Vytvoř ucelenou, fascinující, lidskou a informačně nabitou prezentaci o přesně ${req.slideCount} slidech. Dbej na to, aby měl každý slide unikátní originální název, byl plný reálných faktů a měl kompletně vyplněné všechny prvky daného layoutu.`;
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

  // Namapovat na formát Presentation, stáhnout kvalitní webové obrázky a znormalizovat každý slide
  const slides: SlideContent[] = await Promise.all(
    (parsed.slides || []).map(async (slideData: any, idx: number) => {
      const userInput = req.slidesInput?.[idx];
      let imageUrl = userInput?.imageUrl;

      // Pokud uživatel nenahrál vlastní obrázek a slide je split-image (nebo model navrhl dotaz), stáhneme webový obrázek
      if (!imageUrl && (slideData.layout === 'split-image' || slideData.imageSearchQuery)) {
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

      return normalizeSlide({ ...slideData, imageUrl }, idx, req.topic, userInput);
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
