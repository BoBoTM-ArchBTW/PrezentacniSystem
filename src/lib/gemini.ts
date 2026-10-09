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
            description: 'Volitelný doplňující podtitul.',
          },
          bullets: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Stručné klíčové body pro bullet-list nebo split-image (2-4 body, ne dlouhé odstavce!).',
          },
          cards: {
            type: Type.ARRAY,
            description: '2 až 4 karty s klíčovými koncepty (pouze pro layout cards-grid).',
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'Název karty' },
                text: { type: Type.STRING, description: 'Krátký popis (1-2 věty)' },
                icon: { type: Type.STRING, description: 'Jednoslovný název Lucide ikony (např. Sparkles, Zap, Shield, Cpu, Target, Rocket, Lightbulb)' },
              },
              propertyOrdering: ['title', 'text', 'icon'],
            },
          },
          stat: {
            type: Type.OBJECT,
            description: 'Výrazná statistika (pro layout big-stat).',
            properties: {
              value: { type: Type.STRING, description: 'Výrazná hodnota (např. "85 %", "10x", "3.2 miliardy")' },
              label: { type: Type.STRING, description: 'Co číslo představuje' },
              detail: { type: Type.STRING, description: 'Kontext nebo zdroj' },
            },
            propertyOrdering: ['value', 'label', 'detail'],
          },
          comparison: {
            type: Type.OBJECT,
            description: 'Porovnání dvou věcí (pro layout comparison).',
            properties: {
              leftTitle: { type: Type.STRING, description: 'Název levého sloupce (např. "Tradiční přístup" nebo "Výhody")' },
              leftItems: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Body v levém sloupci' },
              rightTitle: { type: Type.STRING, description: 'Název pravého sloupce (např. "Moderní přístup" nebo "Rizika")' },
              rightItems: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Body v pravém sloupci' },
            },
            propertyOrdering: ['leftTitle', 'leftItems', 'rightTitle', 'rightItems'],
          },
          timeline: {
            type: Type.ARRAY,
            description: 'Kroky procesu nebo časová osa (pro layout timeline, 3-4 kroky).',
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING, description: 'Krok nebo rok (např. "1", "2024", "Fáze I")' },
                title: { type: Type.STRING, description: 'Název kroku' },
                description: { type: Type.STRING, description: 'Stručné shrnutí' },
              },
              propertyOrdering: ['step', 'title', 'description'],
            },
          },
          quote: {
            type: Type.OBJECT,
            description: 'Citát nebo klíčová myšlenka (pro layout quote).',
            properties: {
              text: { type: Type.STRING, description: 'Samotný citát' },
              author: { type: Type.STRING, description: 'Autor nebo zdroj' },
            },
            propertyOrdering: ['text', 'author'],
          },
          imageCaption: {
            type: Type.STRING,
            description: 'Popisek k obrázku (pokud se jedná o split-image).',
          },
          speakerNotes: {
            type: Type.STRING,
            description: 'Detailní mluvené poznámky pro prezentujícího (co má říkat, klávesa S).',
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
        console.log(`[SlideCraft] Generuji prezentaci s modelem: ${model} (pokus ${attempt})...`);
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
          console.log(`[SlideCraft] Model ${model} úspěšně vygeneroval prezentaci.`);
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

        console.warn(`[SlideCraft] Model ${model} (pokus ${attempt}) selhal:`, rawMsg);

        if (isUnavailable && attempt < 2) {
          // Krátká pauza před dalším pokusem
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }

        // Přejít na další model v seznamu
        break;
      }
    }
  }

  // Pokud selhaly všechny modely, zformátovat srozumitelnou chybu
  let cleanMsg = lastError?.message || 'Gemini API je dočasně nedostupné.';
  try {
    const parsedErr = JSON.parse(cleanMsg);
    if (parsedErr?.error?.message) {
      cleanMsg = parsedErr.error.message;
    }
  } catch {
    // Není JSON, ponechat string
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

export async function generatePresentationContent(
  req: GeneratePresentationRequest,
  apiKeyOverride?: string
): Promise<Presentation> {
  const apiKey = apiKeyOverride || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Chybí Gemini API klíč. Zadejte ho v nastavení aplikace (ikona ozubeného kola vpravo nahoře) nebo do proměnné GEMINI_API_KEY.');
  }

  const ai = new GoogleGenAI({ apiKey });

  let systemPrompt = `Jsi špičkový expert na tvorbu moderních, vizuálně působivých a přesvědčivých prezentací (ve stylu Steve Jobs, TED Talks a Silicon Valley pitch decků).
Tvým úkolem je vytvořit strukturovaný obsah prezentace pro HTML/CSS engine.

ZÁSADY PRO PREZENTACE:
1. Žádné dlouhé nudné odstavce textu! Prezentace musí být vizuální, úderná a dynamická.
2. První slide MUSÍ mít layout "hero".
3. Poslední slide MUSÍ mít layout "conclusion".
4. Mezi prvním a posledním slidem střídej různé zajímavé layouty podle povahy informací:
   - "cards-grid" pro 2 až 4 hlavní pilíře, výhody nebo klíčové koncepty.
   - "big-stat" pro šokující nebo klíčová data/čísla.
   - "comparison" pro porovnání dvou stran (např. Minulost vs Budoucnost, Výhody vs Nevýhody).
   - "timeline" pro vývoj v čase nebo postupové kroky.
   - "quote" pro silnou myšlenku nebo výrok.
   - "bullet-list" nebo "split-image" pro přehledné odrážky (max 3-4 úderné body na slide).
5. Pro KAŽDÝ slide vytvoř užitečné "speakerNotes" v češtině, které prezentujícímu napoví, co má publiku říci.
6. Celou prezentaci generuj v češtině (pokud uživatel explicitně nezadá jiné jazykové zadání).
`;

  let userPrompt = '';

  if (req.mode === 'fsd') {
    userPrompt = `REŽIM FSD (Full Self-Driving):
Téma: "${req.topic}"
Požadovaný počet slidů: přesně ${req.slideCount}
${req.context ? `Doplňující kontext a požadavky od uživatele: "${req.context}"` : ''}

Navrhni kompletní prezentaci s logickým příběhem, úvodem, jádrem a závěrem o přesně ${req.slideCount} slidech.`;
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

Tvým úkolem je vzít tyto uživatelské body a přeformulovat je do profesionálních, úderných textů, karet, odrážek a řečnických poznámek. Přesně respektuj zadané téma a poznámky uživatele pro každý slide! Pokud je u slidu nahrán obrázek, nastav layout na "split-image".`;
  }

  const generatedJsonText = await generateWithRetryAndFallback(
    ai,
    `${systemPrompt}\n\n${userPrompt}`
  );

  const parsed = JSON.parse(generatedJsonText);

  // Namapovat na formát Presentation a přiřadit nahrané obrázky v Autopilot režimu
  const slides: SlideContent[] = (parsed.slides || []).map((slideData: any, idx: number) => {
    const userInput = req.slidesInput?.[idx];
    const imageToUse = userInput?.imageUrl;

    let finalLayout = slideData.layout;
    if (imageToUse && finalLayout !== 'split-image') {
      finalLayout = 'split-image';
    }

    return {
      id: `slide_${Date.now()}_${idx}`,
      layout: finalLayout || 'cards-grid',
      title: slideData.title || `Slide ${idx + 1}`,
      subtitle: slideData.subtitle,
      bullets: slideData.bullets,
      cards: slideData.cards,
      stat: slideData.stat,
      comparison: slideData.comparison,
      timeline: slideData.timeline,
      quote: slideData.quote,
      imageUrl: imageToUse,
      imageCaption: slideData.imageCaption,
      speakerNotes: slideData.speakerNotes || '',
    };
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
