import { useSelector } from 'react-redux';
import { ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { WIDGET_TYPES } from '../../utils/dashboard';
import WidgetBody from './Widgets';

// Frame around one widget: icon, title, project name and (in edit mode) move and remove buttons.
export default function WidgetCard({ widget, index, editing, isFirst, isLast, onMove, onRemove }) {
  const meta = WIDGET_TYPES[widget.type] || WIDGET_TYPES.assigned;
  const Icon = meta.icon;
  const project = useSelector((s) => s.projects.items.find((p) => p._id === widget.config?.projectId));

  return (
    <section
      style={{ animationDelay: `${index * 70}ms` }}
      className={`animate-fade-up rounded-xl border bg-surface p-4 min-w-0 transition-shadow hover:shadow-lg ${editing ? 'border-dashed border-brand/60' : 'border-line'}`}
    >
      <header className="flex items-center gap-3 mb-3">
        <span className={`h-9 w-9 shrink-0 rounded-lg flex items-center justify-center ${meta.tint}`}><Icon size={18} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold truncate">{meta.label}</h2>
          {project && <p className="text-xs text-muted truncate">{project.name} · {project.key}</p>}
        </div>
        {editing && (
          <div className="flex items-center gap-0.5">
            <button onClick={() => onMove(index, -1)} disabled={isFirst} title="Move earlier" className="p-1.5 rounded-md text-muted hover:bg-surface-2 disabled:opacity-30"><ArrowUp size={16} /></button>
            <button onClick={() => onMove(index, 1)} disabled={isLast} title="Move later" className="p-1.5 rounded-md text-muted hover:bg-surface-2 disabled:opacity-30"><ArrowDown size={16} /></button>
            <button onClick={() => onRemove(widget.uid)} title="Remove widget" className="p-1.5 rounded-md text-muted hover:bg-surface-2 hover:text-red-500"><Trash2 size={16} /></button>
          </div>
        )}
      </header>
      <WidgetBody widget={widget} />
    </section>
  );
}


