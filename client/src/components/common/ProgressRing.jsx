import { useEffect, useState } from 'react';

// Circular progress indicator that animates to the given percent.
export default function ProgressRing({ percent = 0, size = 96, stroke = 10, color = '#22a06b', track = 'var(--surface-2)', children }) {
  const [p, setP] = useState(0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  // Starts the fill animation shortly after mounting.
  useEffect(() => {
    const t = setTimeout(() => setP(percent), 60);
    return () => clearTimeout(t);
  }, [percent]);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * Math.min(p, 100)) / 100}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-bold">{children}</div>
    </div>
  );
}

