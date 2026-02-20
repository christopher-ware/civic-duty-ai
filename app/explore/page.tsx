'use client';
import { useState } from 'react';
import SpectrumBar from '@/app/components/SpectrumBar';
import { PerspectiveId, PERSPECTIVES_LIST } from '@/app/lib/types';

export default function ExplorePage() {
  const [selected, setSelected] = useState<PerspectiveId | null>(null);
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAsk = async () => {
    if (!selected || !question.trim()) return;
    setLoading(true);
    setResponse('');
    setError('');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ perspectiveId: selected, question: question.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResponse(data.response);

      // Gamification tracking
      const saved = JSON.parse(localStorage.getItem('civic-questions') || '[]');
      saved.push({ question: question.trim(), perspective: selected, timestamp: Date.now() });
      localStorage.setItem('civic-questions', JSON.stringify(saved));
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const p = selected ? PERSPECTIVES_LIST.find(x => x.id === selected) : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🔍 Explore</h1>
        <p className="text-gray-500 mb-8">Pick a perspective, then ask any political question.</p>

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="font-semibold text-gray-700 mb-4">1. Choose a perspective</h2>
          <SpectrumBar selected1={selected} onSelect={setSelected} />
        </div>

        {selected && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <h2 className="font-semibold text-gray-700 mb-3">2. Ask your question</h2>
            <textarea
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAsk(); } }}
              placeholder="e.g. What should we do about healthcare costs?"
              rows={3}
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-400"
            />
            {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
            <button
              onClick={handleAsk}
              disabled={loading || !question.trim()}
              className="mt-3 w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
            >
              {loading ? 'Thinking…' : 'Ask'}
            </button>
          </div>
        )}

        {response && p && (
          <div className="bg-white rounded-2xl shadow overflow-hidden">
            <div className="px-6 py-4 text-white font-semibold" style={{ backgroundColor: p.color }}>
              {p.label}
            </div>
            <div className="px-6 py-5 text-gray-800 leading-relaxed whitespace-pre-wrap">{response}</div>
            <div className="px-6 pb-5">
              <button
                onClick={() => { setResponse(''); setQuestion(''); }}
                className="text-sm text-blue-600 hover:underline"
              >
                Ask another question
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
