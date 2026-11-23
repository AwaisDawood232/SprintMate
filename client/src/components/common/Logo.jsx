import { Rocket } from 'lucide-react';

// SprintMate logo mark with an optional wordmark.
export default function Logo({ size = 28, showText = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-bold text-fg ${className}`}>
      <span
        className="inline-flex items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-violet-600 text-white"
        style={{ width: size, height: size }}
      >
        <Rocket size={size * 0.55} />
      </span>
      {showText && <span style={{ fontSize: size * 0.7 }}>Sprint<span className="text-brand">Mate</span></span>}
    </span>
  );
}