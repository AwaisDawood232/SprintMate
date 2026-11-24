import { useState } from 'react';
import { Plus } from 'lucide-react';

// A "Create" button that turns into a title input; Enter saves, Escape cancels.
export default function QuickCreate({ onCreate, label = 'Create' }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');

  // Sends the title to the parent and closes the input.
  const submit = async () => {
    const t = title.trim();
    setOpen(false);
    setTitle('');
    if (t) await onCreate(t);
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="w-full flex items-center gap-1 rounded-md px-2 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg transition">
        <Plus size={16} /> {label}
      </button>
    );
  }
  return (
    <input
      autoFocus
      value={title}
      maxLength={200}
      placeholder="What needs to be done?"
      onChange={(e) => setTitle(e.target.value)}
      onBlur={submit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') { setTitle(''); setOpen(false); }
      }}
      className="w-full h-10 rounded-md border border-brand bg-surface px-3 text-sm text-fg outline-none ring-2 ring-brand/30"
    />
  );
}

