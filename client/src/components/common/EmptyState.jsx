// Friendly empty-list message with an icon and an optional action.
export default function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="animate-fade-up rounded-lg border border-dashed border-line bg-surface py-12 px-4 text-center">
      <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-linear-to-br from-blue-500/20 to-violet-500/20 text-brand flex items-center justify-center animate-float">
        <Icon size={28} />
      </div>
      <p className="font-semibold">{title}</p>
      {text && <p className="text-sm text-muted mt-1">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

