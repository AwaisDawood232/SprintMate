// Reusable labelled text input that follows the active theme.
export default function Input({ label, required, className = '', ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="block text-xs font-semibold text-muted mb-1">
          {label}{required && <span className="text-red-500"> *</span>}
        </span>
      )}
      <input
        required={required}
        className={`w-full h-10 rounded-md border border-field bg-surface px-3 text-sm text-fg placeholder:text-muted outline-none focus:border-brand focus:ring-2 focus:ring-brand/30 ${className}`}
        {...props}
      />
    </label>
  );
}