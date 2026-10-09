import { NextRequest, NextResponse } from 'next/server';
import { generatePresentationContent } from '@/lib/gemini';
import { GeneratePresentationRequest } from '@/types/presentation';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GeneratePresentationRequest;

    if (!body.topic || !body.topic.trim()) {
      return NextResponse.json({ error: 'Téma prezentace je povinné.' }, { status: 400 });
    }

    if (!body.slideCount || body.slideCount < 1) {
      body.slideCount = 5;
    }

    const presentation = await generatePresentationContent(body, body.apiKey);
    return NextResponse.json(presentation);
  } catch (error: any) {
    console.error('[API /api/generate Error]:', error?.message || error);
    let message = error?.message || 'Nastala neočekávaná chyba při komunikaci s Gemini API.';

    // Pokud je message serializovaný JSON z Google API
    try {
      const parsed = JSON.parse(message);
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
    } catch {
      // Není JSON
    }

    if (
      message.includes('503') ||
      message.includes('high demand') ||
      message.includes('UNAVAILABLE')
    ) {
      message =
        'Servery Google Gemini jsou momentálně přetíženy vysokou poptávkou (Chyba 503). Chvilku počkejte a zkuste to znovu.';
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
