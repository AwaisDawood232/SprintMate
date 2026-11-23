// Reusable button with primary, secondary and danger styles.
export default function Button({ children, variant = 'primary', loading = false, className = '', ...props }) {
  const styles = {
    primary: 'bg-brand text-white hover:bg-brand-hover',
    secondary: 'bg-transparent text-fg border border-field hover:bg-surface-2',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };
  return (
    <button
      disabled={loading || props.disabled}
      className={`h-10 px-4 rounded-md text-sm font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Please wait...' : children}
    </button>
  );
}