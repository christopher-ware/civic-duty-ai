'use client';
import { PERSPECTIVES_LIST, PerspectiveId } from '@/app/lib/types';

interface Props {
  selected1: PerspectiveId | null;
  selected2?: PerspectiveId | null;
  onSelect: (id: PerspectiveId) => void;
  disabled?: boolean;
}

export default function SpectrumBar({ selected1, selected2 = null, onSelect, disabled }: Props) {
  return (
    <div>
      {/* Gradient bar with buttons */}
      <div
        className="relative h-16 rounded-xl mb-4"
        style={{ background: 'linear-gradient(to right, #7f1d1d, #dc2626, #f87171, #6b7280, #60a5fa, #2563eb, #1e3a8a)' }}
      >
        {PERSPECTIVES_LIST.map((p) => {
          const pos = ((p.position - 1) / (PERSPECTIVES_LIST.length - 1)) * 100;
          const isP1 = p.id === selected1;
          const isP2 = p.id === selected2;
          const badge = isP1 ? '1' : isP2 ? '2' : null;
          return (
            <button
              key={p.id}
              onClick={() => onSelect(p.id)}
              disabled={disabled}
              title={p.label}
              className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full border-4 border-white font-bold text-white text-sm flex items-center justify-center transition-all
                ${isP1 || isP2 ? 'scale-125 ring-4 ring-yellow-400 z-10' : 'hover:scale-110 opacity-80 hover:opacity-100'}`}
              style={{ left: `${pos}%`, backgroundColor: p.color }}
            >
              {badge}
            </button>
          );
        })}
      </div>

      {/* Labels */}
      <div className="flex justify-between text-xs text-gray-500 px-2">
        <span>← Far-Left</span>
        <span>Far-Right →</span>
      </div>

      {/* Selected info */}
      {(selected1 || selected2) && (
        <div className={`mt-4 grid gap-3 ${selected2 !== null ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {[selected1, selected2].map((id, i) => {
            if (id === null || id === undefined) return null;
            const p = PERSPECTIVES_LIST.find(x => x.id === id)!;
            return (
              <div key={i} className="p-3 rounded-lg border-2 text-sm" style={{ borderColor: p.color }}>
                <span className="font-semibold text-xs text-gray-500 block mb-1">
                  {selected2 !== null ? `Perspective ${i + 1}` : 'Selected'}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                  <span className="font-semibold text-gray-900">{p.label}</span>
                </div>
                <p className="text-gray-500 mt-1 text-xs">{p.description}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
