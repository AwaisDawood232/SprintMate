// Reusable labelled dropdown that follows the active theme.
export default function Select({ label, className = '', children, ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-xs font-semibold text-muted mb-1">{label}</span>}
      <select
        className={`w-full h-10 rounded-md border border-field bg-surface px-3 text-sm text-fg outline-none focus:border-brand focus:ring-2 focus:ring-brand/30 ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

