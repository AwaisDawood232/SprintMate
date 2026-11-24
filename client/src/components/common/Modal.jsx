import { useEffect } from 'react';
import { X } from 'lucide-react';

// Reusable popup: bottom sheet on mobile, centered dialog on larger screens.
export default function Modal({ title, onClose, children, width = 'max-w-lg' }) {
  // Closes the modal when the Escape key is pressed.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 sm:p-4" onMouseDown={onClose}>
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className={`animate-pop w-full ${width} max-h-[92vh] overflow-y-auto rounded-t-xl sm:rounded-xl bg-surface text-fg border border-line shadow-2xl`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-surface-2 text-muted" aria-label="Close"><X size={20} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}


