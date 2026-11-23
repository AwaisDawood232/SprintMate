import { Hammer } from 'lucide-react';

// Placeholder page for features that arrive in a later phase.
export default function ComingSoon({ title, phase }) {
  return (
    <div className="rounded-lg border border-line bg-surface py-16 px-4 text-center">
      <div className="mx-auto mb-4 h-14 w-14 rounded-xl bg-brand/15 text-brand flex items-center justify-center"><Hammer size={26} /></div>
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="text-sm text-muted mt-1">This page will be built in Phase {phase}.</p>
    </div>
  );
}