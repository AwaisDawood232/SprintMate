import { Component } from 'react';
import { TriangleAlert } from 'lucide-react';

// Catches unexpected crashes in the UI and shows a recovery screen instead of a blank page.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  // Switches to the error screen when any child component throws.
  static getDerivedStateFromError() {
    return { failed: true };
  }

  // Draws the normal app, or the recovery screen after a crash.
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen bg-bg text-fg flex flex-col items-center justify-center gap-3 p-6 text-center">
        <TriangleAlert size={40} className="text-orange-500" />
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="text-sm text-muted">Please reload the page. If it keeps happening, tell your team admin.</p>
        <button onClick={() => { window.location.href = '/'; }} className="h-10 px-5 rounded-md bg-brand text-white text-sm font-semibold">Reload SprintMate</button>
      </div>
    );
  }
}


