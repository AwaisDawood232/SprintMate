import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Logo from '../components/common/Logo';

// Friendly page shown when the address does not exist.
export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg text-fg flex flex-col items-center justify-center gap-4 p-6 text-center">
      <Logo size={32} />
      <div className="h-16 w-16 rounded-2xl bg-brand/15 text-brand flex items-center justify-center animate-float"><Compass size={32} /></div>
      <h1 className="text-5xl font-extrabold">404</h1>
      <p className="text-muted">This page does not exist or was moved.</p>
      <Link to="/" className="h-10 px-5 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center">Back to SprintMate</Link>
    </div>
  );
}

