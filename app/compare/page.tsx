'use client';
import { useState } from 'react';
import SpectrumBar from '@/app/components/SpectrumBar';
import { PerspectiveId, PERSPECTIVES, PERSPECTIVES_LIST } from '@/app/lib/types';

export default function ComparePage() {
  const [p1, setP1] = useState<PerspectiveId | null>(null);
  const [p2, setP2] = useState<PerspectiveId | null>(null);
  const [question, setQuestion] = useState('');
  const [responses, setResponses] = useState<Record<PerspectiveId, string> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [votes, setVotes] = useState<Record<string, boolean>>({});

  const handleSelect = (id: PerspectiveId) => {
    if (!p1) { setP1(id); return; }
    if (!p2 && id !== p1) { setP2(id); return; }
    // Reset and start over
    setP1(id);
    setP2(null);
    setResponses(null);
  };

  const handleCompare = async () => {
    if (!p1 || !p2 || !question.trim()) return;
    setLoading(true);
    setError('');
    setResponses(null);
    setVotes({});

    try {
      const [r1, r2] = await Promise.all([
        fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ perspectiveId: p1, question: question.trim() }),
        }).then(r => r.json()),
        fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ perspectiveId: p2, question: question.trim() }),
        }).then(r => r.json()),
      ]);

      if (r1.error || r2.error) throw new Error(r1.error || r2.error);

      setResponses({ [p1]: r1.response, [p2]: r2.response } as Record<PerspectiveId, string>);

      // Gamification
      const saved = JSON.parse(localStorage.getItem('civic-questions') || '[]');
      saved.push({ question: question.trim(), perspectives: [p1, p2], timestamp: Date.now() });
      localStorage.setItem('civic-questions', JSON.stringify(saved));
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = (id: PerspectiveId) => {
    if (votes[id]) return;
    setVotes(v => ({ ...v, [id]: true }));
    const saved = JSON.parse(localStorage.getItem('civic-votes') || '[]');
    saved.push({ perspective: id, question, timestamp: Date.now() });
    localStorage.setItem('civic-votes', JSON.stringify(saved));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🎭 Compare</h1>
        <p className="text-gray-500 mb-8">Select two perspectives and see them answer the same question side by side.</p>

        {/* Perspective Selector */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="font-semibold text-gray-700 mb-1">1. Pick two perspectives</h2>
          <p className="text-sm text-gray-400 mb-4">
            {!p1 ? 'Click any position on the bar' : !p2 ? 'Now pick a second perspective' : 'Click any position to reset and start over'}
          </p>
          <SpectrumBar selected1={p1} selected2={p2} onSelect={handleSelect} disabled={loading} />
        </div>

        {/* Question */}
        {p1 && p2 && !responses && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <h2 className="font-semibold text-gray-700 mb-3">2. Ask your question</h2>
            <textarea
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="e.g. What should we do about the national debt?"
              rows={3}
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 placeholder-gray-400"
            />
            {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
            <button
              onClick={handleCompare}
              disabled={loading || !question.trim()}
              className="mt-3 w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-all"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Generating both responses…
                </span>
              ) : '🎭 Compare'}
            </button>
          </div>
        )}

        {/* Results */}
        {responses && p1 && p2 && (
          <>
            <div className="text-center mb-6">
              <p className="text-lg font-semibold text-gray-700 italic">"{question}"</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {([p1, p2] as PerspectiveId[]).map(id => {
                const cfg = PERSPECTIVES[id];
                return (
                  <div key={id} className="bg-white rounded-2xl shadow overflow-hidden flex flex-col">
                    <div className="px-6 py-4 text-white" style={{ backgroundColor: cfg.color }}>
                      <div className="font-bold text-lg">{cfg.label}</div>
                      <div className="text-sm opacity-80">{cfg.description}</div>
                    </div>
                    <div className="px-6 py-5 text-gray-800 leading-relaxed whitespace-pre-wrap flex-1">
                      {responses[id]}
                    </div>
                    <div className="px-6 pb-5">
                      <button
                        onClick={() => handleVote(id)}
                        disabled={!!votes[id]}
                        className={`w-full py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                          votes[id]
                            ? 'border-green-500 bg-green-50 text-green-700'
                            : 'border-gray-300 hover:border-purple-400 text-gray-600 hover:bg-purple-50'
                        }`}
                      >
                        {votes[id] ? '✓ Well Argued' : '👍 Well Argued'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="text-center">
              <button
                onClick={() => { setResponses(null); setQuestion(''); setVotes({}); }}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl"
              >
                Compare Again
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
