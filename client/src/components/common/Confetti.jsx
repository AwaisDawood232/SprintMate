import { useEffect, useState } from 'react';

const COLORS = ['#388bff', '#22a06b', '#e2a512', '#e5493a', '#904ee2', '#00c7e6'];

// Falling confetti shown for a few seconds to celebrate (for example a finished sprint).
export default function Confetti({ onDone }) {
  const [pieces] = useState(() =>
    Array.from({ length: 70 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.7,
      duration: 1.8 + Math.random() * 1.6,
      size: 6 + Math.random() * 7,
      color: COLORS[i % COLORS.length],
      round: i % 3 === 0,
    }))
  );

  // Removes the confetti after the animation ends.
  useEffect(() => {
    const t = setTimeout(onDone, 3800);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="pointer-events-none fixed inset-0 z-60 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`absolute -top-4 block animate-confetti ${p.round ? 'rounded-full' : 'rounded-sm'}`}
          style={{ left: `${p.left}%`, width: p.size, height: p.size * 1.4, background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }}
        />
      ))}
    </div>
  );
}

