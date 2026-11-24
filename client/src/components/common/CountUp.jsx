import { useEffect, useState } from 'react';

// Animates a number from 0 up to its value.
export default function CountUp({ value = 0, duration = 900, suffix = '' }) {
  const [n, setN] = useState(0);

  // Runs the counting animation whenever the value changes.
  useEffect(() => {
    let frame;
    const begin = performance.now();
    const tick = (now) => {
      const p = Math.min((now - begin) / duration, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <>{n}{suffix}</>;
}

