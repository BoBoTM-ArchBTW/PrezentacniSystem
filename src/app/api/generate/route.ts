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
    console.error('Chyba při generování prezentace:', error);
    const message = error?.message || 'Nastala neočekávaná chyba při komunikaci s Gemini API.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
