import Skeleton from './Skeleton';

// Shows a skeleton while loading, a message on error, otherwise calls children(data).
export default function Loadable({ state, children }) {
  if (state.error) return <p className="py-8 text-center text-sm text-muted">This data is not available.</p>;
  if (!state.data) {
    return <div className="space-y-2"><Skeleton className="h-8" /><Skeleton className="h-8" /><Skeleton className="h-8" /></div>;
  }
  return children(state.data);
}


