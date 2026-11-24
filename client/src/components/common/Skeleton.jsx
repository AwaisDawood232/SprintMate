// Pulsing grey placeholder shown while data is loading.
export default function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`animate-pulse rounded-md bg-surface-2 ${className}`} />;
}

