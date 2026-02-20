import { NextRequest, NextResponse } from 'next/server';
import { PerspectiveId, PERSPECTIVES } from '@/app/lib/types';
import { getSystemPrompt } from '@/app/lib/prompts';
import { ollamaChat } from '@/app/lib/ollama';

async function debateRound(
  perspectiveId: PerspectiveId,
  type: string,
  topic: string,
  context: string
): Promise<string> {
  const base = getSystemPrompt(perspectiveId);
  const instructions: Record<string, string> = {
    opening:   `Give your OPENING STATEMENT on this debate topic in ~150 words. State your position clearly.\n\nTopic: "${topic}"`,
    crossExam: `Give your CROSS-EXAMINATION in ~150 words. Challenge your opponent's key points with pointed questions.\n\nTopic: "${topic}"\n\nOpponent's opening:\n"${context}"`,
    rebuttal:  `Give your REBUTTAL in ~150 words. Respond to the cross-examination and defend your position.\n\nTopic: "${topic}"\n\nOpponent's cross-exam:\n"${context}"`,
    closing:   `Give your CLOSING STATEMENT in ~150 words. Make your final compelling case.\n\nTopic: "${topic}"`,
  };
  return ollamaChat(base, instructions[type]);
}

export async function POST(req: NextRequest) {
  try {
    const { perspective1, perspective2, question } = await req.json();

    if (!perspective1 || !perspective2 || !question) {
      return NextResponse.json({ error: 'perspective1, perspective2, and question are required' }, { status: 400 });
    }

    if (!PERSPECTIVES[perspective1 as PerspectiveId] || !PERSPECTIVES[perspective2 as PerspectiveId]) {
      return NextResponse.json({ error: 'Invalid perspective IDs' }, { status: 400 });
    }

    const p1 = perspective1 as PerspectiveId;
    const p2 = perspective2 as PerspectiveId;
    const rounds: { speaker: PerspectiveId; type: string; content: string; roundNumber: number }[] = [];

    // Round 1 & 2: Openings
    const open1 = await debateRound(p1, 'opening', question, '');
    rounds.push({ speaker: p1, type: 'opening', content: open1, roundNumber: 1 });

    const open2 = await debateRound(p2, 'opening', question, '');
    rounds.push({ speaker: p2, type: 'opening', content: open2, roundNumber: 2 });

    // Round 3 & 4: Cross-Exam (each challenges opponent's opening)
    const cross1 = await debateRound(p1, 'crossExam', question, open2);
    rounds.push({ speaker: p1, type: 'cross-exam', content: cross1, roundNumber: 3 });

    const cross2 = await debateRound(p2, 'crossExam', question, open1);
    rounds.push({ speaker: p2, type: 'cross-exam', content: cross2, roundNumber: 4 });

    // Round 5 & 6: Rebuttals (each responds to opponent's cross-exam)
    const reb1 = await debateRound(p1, 'rebuttal', question, cross2);
    rounds.push({ speaker: p1, type: 'rebuttal', content: reb1, roundNumber: 5 });

    const reb2 = await debateRound(p2, 'rebuttal', question, cross1);
    rounds.push({ speaker: p2, type: 'rebuttal', content: reb2, roundNumber: 6 });

    // Round 7 & 8: Closings
    const close1 = await debateRound(p1, 'closing', question, '');
    rounds.push({ speaker: p1, type: 'closing', content: close1, roundNumber: 7 });

    const close2 = await debateRound(p2, 'closing', question, '');
    rounds.push({ speaker: p2, type: 'closing', content: close2, roundNumber: 8 });

    return NextResponse.json({ debate: { rounds, firstSpeaker: p1 } });
  } catch (err: any) {
    console.error('Debate error:', err);
    return NextResponse.json({ error: err?.message || 'Failed to generate debate' }, { status: 500 });
  }
}
