'use client';

import { useState } from 'react';
import { PERSPECTIVES, PerspectiveId } from '@/app/lib/types';

interface DebateRound {
  speaker: PerspectiveId;
  type: 'opening' | 'cross-exam' | 'rebuttal' | 'closing';
  content: string;
  roundNumber: number;
}

export default function DebatePage() {
  const [perspective1, setPerspective1] = useState<PerspectiveId | null>(null);
  const [perspective2, setPerspective2] = useState<PerspectiveId | null>(null);
  const [question, setQuestion] = useState('');
  const [debate, setDebate] = useState<{
    rounds: DebateRound[];
    firstSpeaker: PerspectiveId;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentRound, setCurrentRound] = useState(0);
  const [winner, setWinner] = useState<PerspectiveId | null>(null);

  const perspectivesList = Object.values(PERSPECTIVES)
    .sort((a, b) => a.position - b.position);

  const handleSelectPerspective = (perspective: PerspectiveId) => {
    if (!perspective1) {
      setPerspective1(perspective);
    } else if (!perspective2 && perspective !== perspective1) {
      setPerspective2(perspective);
    } else {
      setPerspective1(perspective);
      setPerspective2(null);
    }
  };

  const startDebate = async () => {
    if (!perspective1 || !perspective2 || !question.trim()) return;

    setLoading(true);
    setDebate(null);
    setCurrentRound(0);
    setWinner(null);

    try {
      const response = await fetch('/api/debate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          perspective1,
          perspective2,
          question: question.trim(),
        }),
      });

      const data = await response.json();

      if (data.debate) {
        setDebate(data.debate);

        // Track debate in localStorage
        const debates = JSON.parse(localStorage.getItem('civic-debates') || '[]');
        debates.push({
          question: question.trim(),
          perspectives: [perspective1, perspective2],
          firstSpeaker: data.debate.firstSpeaker,
          timestamp: Date.now(),
        });
        localStorage.setItem('civic-debates', JSON.stringify(debates));

        // Auto-reveal rounds one by one
        revealRounds(data.debate.rounds.length);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const revealRounds = (totalRounds: number) => {
    let round = 0;
    const interval = setInterval(() => {
      round++;
      setCurrentRound(round);
      if (round >= totalRounds) {
        clearInterval(interval);
      }
    }, 3000);
  };

  const handleVoteWinner = (perspectiveId: PerspectiveId) => {
    setWinner(perspectiveId);

    const votes = JSON.parse(localStorage.getItem('civic-votes') || '[]');
    votes.push({
      questionId: btoa(question),
      perspective: perspectiveId,
      voteType: 'debate-winner',
      timestamp: Date.now(),
    });
    localStorage.setItem('civic-votes', JSON.stringify(votes));
  };

  const getRoundIcon = (type: string) => {
    switch (type) {
      case 'opening': return '🎤';
      case 'cross-exam': return '❓';
      case 'rebuttal': return '🔄';
      case 'closing': return '🎯';
      default: return '💬';
    }
  };

  const getRoundLabel = (type: string) => {
    switch (type) {
      case 'opening': return 'Opening Statement';
      case 'cross-exam': return 'Cross-Examination';
      case 'rebuttal': return 'Rebuttal';
      case 'closing': return 'Closing Statement';
      default: return type;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ⚖️ Lincoln-Douglas Debate
          </h1>
          <p className="text-lg text-gray-600">
            Pick two perspectives for an 8-round Lincoln-Douglas style debate.
          </p>
        </div>

        {/* Spectrum Selector */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Select Two Debaters
          </h2>
          <p className="text-sm text-gray-400 mb-4">
            {!perspective1 ? 'Click any position on the bar' : !perspective2 ? 'Now pick a second debater' : 'Both selected — enter a topic below'}
          </p>

          {/* Linear Spectrum */}
          <div className="relative h-24 mb-6">
            <div
              className="absolute inset-0 rounded-lg"
              style={{
                background: 'linear-gradient(to right, #7f1d1d, #dc2626, #f87171, #6b7280, #60a5fa, #2563eb, #1e3a8a)',
              }}
            />

            {perspectivesList.map((perspective) => {
              const position = ((perspective.position - 1) / (perspectivesList.length - 1)) * 100;
              const isSelected = perspective.id === perspective1 || perspective.id === perspective2;
              const number = perspective.id === perspective1 ? '1' : perspective.id === perspective2 ? '2' : null;

              return (
                <button
                  key={perspective.id}
                  onClick={() => handleSelectPerspective(perspective.id)}
                  className={`
                    absolute top-1/2 -translate-y-1/2 -translate-x-1/2
                    w-14 h-14 rounded-full border-4 border-white
                    transition-all duration-200 flex items-center justify-center
                    ${isSelected ? 'scale-125 ring-4 ring-yellow-400' : 'hover:scale-110'}
                  `}
                  style={{
                    left: `${position}%`,
                    backgroundColor: perspective.color,
                  }}
                  disabled={loading}
                >
                  {number && <span className="text-white font-bold text-xl">{number}</span>}
                </button>
              );
            })}
          </div>

          {/* Selected Debaters */}
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            <div className={`p-4 rounded-lg border-2 ${perspective1 ? 'border-blue-500' : 'border-dashed border-gray-300'}`}>
              <div className="text-sm font-medium text-gray-600 mb-2">Debater 1</div>
              {perspective1 ? (
                <div>
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: PERSPECTIVES[perspective1].color }} />
                    <span className="font-semibold">{PERSPECTIVES[perspective1].label}</span>
                  </div>
                  <p className="text-sm text-gray-600">{PERSPECTIVES[perspective1].description}</p>
                </div>
              ) : (
                <div className="text-center text-gray-400 py-2">Select first debater</div>
              )}
            </div>

            <div className={`p-4 rounded-lg border-2 ${perspective2 ? 'border-blue-500' : 'border-dashed border-gray-300'}`}>
              <div className="text-sm font-medium text-gray-600 mb-2">Debater 2</div>
              {perspective2 ? (
                <div>
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: PERSPECTIVES[perspective2].color }} />
                    <span className="font-semibold">{PERSPECTIVES[perspective2].label}</span>
                  </div>
                  <p className="text-sm text-gray-600">{PERSPECTIVES[perspective2].description}</p>
                </div>
              ) : (
                <div className="text-center text-gray-400 py-2">Select second debater</div>
              )}
            </div>
          </div>
        </div>

        {/* Question Input */}
        {perspective1 && perspective2 && !debate && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Debate Topic
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What should they debate about?"
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900"
              disabled={loading}
            />
            <button
              onClick={startDebate}
              disabled={loading || !question.trim()}
              className="mt-4 w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Generating debate (this takes a few minutes)…
                </span>
              ) : '⚖️ Start Debate'}
            </button>
          </div>
        )}

        {/* Debate Display */}
        {debate && (
          <div className="space-y-6">
            {/* Debate Header */}
            <div className="bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-2">Debate Topic:</h2>
              <p className="text-lg mb-4">{question}</p>

              {/* VS centered between debaters */}
              <div className="flex items-center justify-center space-x-6">
                {/* Debater 1 */}
                <div className="text-center flex-1">
                  <div className="flex items-center justify-center mb-1">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: PERSPECTIVES[perspective1!].color }} />
                    <span className="font-semibold">{PERSPECTIVES[perspective1!].label}</span>
                  </div>
                  {debate.firstSpeaker === perspective1 && (
                    <span className="text-xs bg-white/30 px-2 py-1 rounded inline-block">First Speaker</span>
                  )}
                </div>

                {/* VS in the middle */}
                <div className="text-3xl font-bold px-4">VS</div>

                {/* Debater 2 */}
                <div className="text-center flex-1">
                  <div className="flex items-center justify-center mb-1">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: PERSPECTIVES[perspective2!].color }} />
                    <span className="font-semibold">{PERSPECTIVES[perspective2!].label}</span>
                  </div>
                  {debate.firstSpeaker === perspective2 && (
                    <span className="text-xs bg-white/30 px-2 py-1 rounded inline-block">First Speaker</span>
                  )}
                </div>
              </div>
            </div>

            {/* Debate Timeline */}
            <div className="relative">
              {/* Center line */}
              <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gray-300 -translate-x-1/2 hidden md:block" />

              {/* Rounds */}
              {debate.rounds.map((round, index) => {
                if (index >= currentRound) return null;

                const isLeft = round.speaker === perspective1;
                const config = PERSPECTIVES[round.speaker];

                return (
                  <div
                    key={index}
                    className={`relative flex items-start mb-8 ${isLeft ? 'md:justify-start' : 'md:justify-end'}`}
                  >
                    {/* Round indicator (center) */}
                    <div className="absolute left-1/2 -translate-x-1/2 z-10 hidden md:block">
                      <div
                        className="w-12 h-12 rounded-full bg-white border-4 flex items-center justify-center text-xl"
                        style={{ borderColor: config.color }}
                      >
                        {getRoundIcon(round.type)}
                      </div>
                    </div>

                    {/* Content card */}
                    <div
                      className="w-full md:w-5/12 bg-white rounded-lg shadow-lg p-6 border-l-4"
                      style={{ borderLeftColor: config.color }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: config.color }} />
                          <span className="font-semibold text-gray-900">{config.label}</span>
                        </div>
                        <span className="text-xs text-gray-500">{getRoundLabel(round.type)}</span>
                      </div>
                      <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{round.content}</p>
                      <div className="mt-3 text-xs text-gray-400">Round {round.roundNumber}</div>
                    </div>
                  </div>
                );
              })}

              {/* Loading indicator */}
              {(loading || currentRound < debate.rounds.length) && (
                <div className="text-center py-8">
                  <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full">
                    <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Next round loading...
                  </div>
                </div>
              )}
            </div>

            {/* Vote for Winner */}
            {currentRound >= debate.rounds.length && !loading && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-center mb-6">Who Made the Better Argument?</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {([perspective1, perspective2] as PerspectiveId[]).map((pid) => (
                    <button
                      key={pid}
                      onClick={() => handleVoteWinner(pid)}
                      disabled={!!winner}
                      className={`p-6 rounded-lg border-2 transition-all disabled:opacity-50
                        ${winner === pid
                          ? 'border-green-500 bg-green-50 scale-105'
                          : 'border-gray-300 hover:border-blue-500'
                        }`}
                    >
                      <div className="flex items-center justify-center mb-2">
                        <div className="w-6 h-6 rounded-full mr-2" style={{ backgroundColor: PERSPECTIVES[pid].color }} />
                        <span className="font-semibold text-lg">{PERSPECTIVES[pid].label}</span>
                      </div>
                      {winner === pid && (
                        <div className="text-green-600 font-semibold">✓ Your Vote</div>
                      )}
                    </button>
                  ))}
                </div>

                {winner && (
                  <div className="mt-6 text-center">
                    <button
                      onClick={() => {
                        setDebate(null);
                        setCurrentRound(0);
                        setWinner(null);
                        setQuestion('');
                        setPerspective1(null);
                        setPerspective2(null);
                      }}
                      className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg"
                    >
                      Start New Debate
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
