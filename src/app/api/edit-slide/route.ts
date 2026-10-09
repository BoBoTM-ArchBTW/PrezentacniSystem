import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import { SlideContent, SlideLayout } from '@/types/presentation';
import { fetchHighResWebImage } from '@/lib/webImages';
import { normalizeSlide, formatGeminiError } from '@/lib/gemini';

const singleSlideSchema = {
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
      description: 'Rozvržení slidu.',
    },
    title: {
      type: Type.STRING,
      description: 'Výstižný název slidu.',
    },
    subtitle: {
      type: Type.STRING,
      description: 'Doplňující podtitul slidu.',
    },
    bullets: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Odrážky slidu (3 až 4 úderné body).',
    },
    cards: {
      type: Type.ARRAY,
      description: 'Karty pro layout cards-grid.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          text: { type: Type.STRING },
          icon: { type: Type.STRING },
        },
        propertyOrdering: ['title', 'text', 'icon'],
        required: ['title', 'text'],
      },
    },
    stat: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING },
        label: { type: Type.STRING },
        detail: { type: Type.STRING },
      },
      propertyOrdering: ['value', 'label', 'detail'],
    },
    comparison: {
      type: Type.OBJECT,
      properties: {
        leftTitle: { type: Type.STRING },
        leftItems: { type: Type.ARRAY, items: { type: Type.STRING } },
        rightTitle: { type: Type.STRING },
        rightItems: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      propertyOrdering: ['leftTitle', 'leftItems', 'rightTitle', 'rightItems'],
    },
    timeline: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
        },
        propertyOrdering: ['step', 'title', 'description'],
        required: ['step', 'title', 'description'],
      },
    },
    quote: {
      type: Type.OBJECT,
      properties: {
        text: { type: Type.STRING },
        author: { type: Type.STRING },
      },
      propertyOrdering: ['text', 'author'],
    },
    imageCaption: {
      type: Type.STRING,
    },
    imageSearchQuery: {
      type: Type.STRING,
      description: '2-4 anglická klíčová slova fyzického produktu či osobnosti.',
    },
    speakerNotes: {
      type: Type.STRING,
      description: 'Řečnické poznámky k tomuto slidu.',
    },
  },
  propertyOrdering: ['layout', 'title'],
  required: ['layout', 'title', 'subtitle', 'bullets', 'speakerNotes'],
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slide, instruction, topic, apiKey: clientApiKey } = body as {
      slide: SlideContent;
      instruction: string;
      topic: string;
      apiKey?: string;
    };

    if (!slide || !instruction || !instruction.trim()) {
      return NextResponse.json(
        { error: 'Chybí data slidu nebo pokyn k úpravě.' },
        { status: 400 }
      );
    }

    const apiKey = clientApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Chybí Gemini API klíč.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Jsi profesionální editor prezentací v systému FckPowerPoint.
Téma prezentace: "${topic || 'Prezentace'}"

Aktuální obsah slidu:
${JSON.stringify(slide, null, 2)}

Uživatel si přeje tento slide upravit následujícím způsobem:
"${instruction.trim()}"

Tvým úkolem je upravit slide přesně podle přání uživatele.
Pravidla:
- Pokud uživatel požaduje změnu layoutu (např. na timeline, cards-grid, big-stat, comparison, split-image), zvol odpovídající layout a vyplň příslušná pole.
- Pokud upravuješ text, piš přirozeně, lidsky, bez zbytečné omáčky.
- Pokud je layout "split-image", uveď konkrétní anglické "imageSearchQuery" (např. pro produkt či osobu).
- Zachovej konzistentní styl s celou prezentací.
- Vrať aktualizovaný slide ve formátu JSON dle schématu.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: singleSlideSchema,
        temperature: 0.6,
      },
    });

    if (!response.text) {
      throw new Error('Gemini nevrátilo žádnou odpověď.');
    }

    const updatedData = JSON.parse(response.text);

    let imageUrl = slide.imageUrl;
    // Pokud je slide split-image a uživatel změnil dotaz nebo slide dříve neměl obrázek
    if (
      updatedData.layout === 'split-image' &&
      updatedData.imageSearchQuery &&
      updatedData.imageSearchQuery !== slide.imageSearchQuery
    ) {
      try {
        const webImg = await fetchHighResWebImage(
          updatedData.imageSearchQuery,
          updatedData.title,
          topic
        );
        if (webImg) {
          imageUrl = webImg;
        }
      } catch (e) {
        console.warn('Chyba při stahování nového obrázku pro slide:', e);
      }
    }

    const normalized = normalizeSlide(
      { ...updatedData, imageUrl, id: slide.id },
      1, // idx
      10, // totalSlides (not 0, not last, to allow user chosen layout)
      topic || 'Prezentace',
      'concise'
    );

    // Pokud uživatel výslovně chtěl hero nebo conclusion, zachováme to
    if (updatedData.layout === 'hero' || updatedData.layout === 'conclusion') {
      normalized.layout = updatedData.layout;
    }

    return NextResponse.json({ slide: normalized });
  } catch (err: any) {
    console.error('Chyba při úpravě slidu:', err);
    const message = formatGeminiError(err);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
