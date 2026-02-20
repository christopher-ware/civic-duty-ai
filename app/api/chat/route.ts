import { NextRequest, NextResponse } from 'next/server';
import { PerspectiveId } from '@/app/lib/types';
import { getSystemPrompt } from '@/app/lib/prompts';
import { ollamaChat } from '@/app/lib/ollama';

export async function POST(req: NextRequest) {
  try {
    const { perspectiveId, question } = await req.json();

    if (!perspectiveId || !question) {
      return NextResponse.json({ error: 'perspectiveId and question are required' }, { status: 400 });
    }

    const systemPrompt = getSystemPrompt(perspectiveId as PerspectiveId);
    if (!systemPrompt) {
      return NextResponse.json({ error: 'Invalid perspectiveId' }, { status: 400 });
    }

    const response = await ollamaChat(systemPrompt, question);
    return NextResponse.json({ response, perspectiveId });
  } catch (err: any) {
    console.error('Chat API error:', err);
    const msg = err?.message?.includes('ECONNREFUSED')
      ? 'Cannot connect to Ollama. Make sure it is running on port 11434.'
      : err?.message || 'Failed to generate response';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
