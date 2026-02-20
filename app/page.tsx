import Link from 'next/link';

const modes = [
  {
    href: '/explore',
    icon: '🔍',
    title: 'Explore',
    sub: 'Single perspective',
    desc: 'Pick one viewpoint and ask any political question. See how that perspective frames the issue.',
    border: 'hover:border-blue-400',
    grad: 'from-blue-500 to-blue-700',
  },
  {
    href: '/compare',
    icon: '🎭',
    title: 'Compare',
    sub: 'Side-by-side',
    desc: 'Choose two perspectives, ask one question, and see both responses side by side. Vote on who argued better.',
    border: 'hover:border-purple-400',
    grad: 'from-purple-500 to-purple-700',
  },
  {
    href: '/debate',
    icon: '⚖️',
    title: 'Debate',
    sub: '8-round Lincoln-Douglas',
    desc: 'Pick two perspectives for a full structured debate: openings, cross-examination, rebuttals, and closings.',
    border: 'hover:border-red-400',
    grad: 'from-red-500 to-red-700',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">civic-duty.ai</h1>
          <p className="text-xl text-gray-500 max-w-xl mx-auto">
            Explore political perspectives through AI — powered by local Ollama, no API costs.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {modes.map(m => (
            <Link
              key={m.href}
              href={m.href}
              className={`block bg-white rounded-2xl shadow border-2 border-gray-100 ${m.border} p-7 transition-all hover:shadow-lg hover:-translate-y-1`}
            >
              <div className={`inline-flex w-12 h-12 rounded-xl bg-gradient-to-br ${m.grad} items-center justify-center text-2xl mb-4 shadow`}>
                {m.icon}
              </div>
              <h2 className="text-xl font-bold text-gray-900">{m.title}</h2>
              <p className="text-xs font-medium text-gray-400 mb-2">{m.sub}</p>
              <p className="text-gray-600 text-sm leading-relaxed">{m.desc}</p>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex justify-center gap-8 text-sm text-gray-400">
          <span>🔍 +10 pts / question</span>
          <span>👍 +5 pts / vote</span>
          <span>⚖️ +25 pts / debate</span>
        </div>
      </div>
    </div>
  );
}
