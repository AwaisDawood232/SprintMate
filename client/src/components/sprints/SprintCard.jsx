import { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { ChevronDown, CalendarDays, Target, Play, Flag, Pencil, Trash2, Inbox } from 'lucide-react';
import { formatRange } from '../../utils/sprint';
import BacklogRow from './BacklogRow';
import QuickCreate from '../board/QuickCreate';

// Small colored pill showing story points for one status group.
const Chip = ({ color, value, title }) => (
  <span title={title} className="min-w-6 rounded-full px-2 py-0.5 text-center text-[11px] font-semibold text-white" style={{ background: color }}>{value}</span>
);

// Small icon button used in the sprint header.
const IconBtn = ({ title, onClick, children, danger }) => (
  <button onClick={onClick} title={title} aria-label={title} className={`p-1.5 rounded-md text-muted hover:bg-surface-2 ${danger ? 'hover:text-red-500' : 'hover:text-fg'}`}>{children}</button>
);

// A sprint (or the backlog when sprint is null): header, progress, droppable issue list and quick create.
export default function SprintCard({ sprint, issues, sprints, hasActive, canEdit, onMove, onQuickCreate, onStart, onComplete, onEdit, onDelete }) {
  const [open, setOpen] = useState(true);
  const isBacklog = !sprint;
  const active = sprint?.status === 'active';

  const sum = (list) => list.reduce((s, i) => s + (i.storyPoints || 0), 0);
  const todoPts = sum(issues.filter((i) => i.status === 'todo'));
  const progPts = sum(issues.filter((i) => ['in_progress', 'in_review'].includes(i.status)));
  const donePts = sum(issues.filter((i) => i.status === 'done'));
  const percent = issues.length ? Math.round((issues.filter((i) => i.status === 'done').length / issues.length) * 100) : 0;
  const range = sprint ? formatRange(sprint) : '';

  return (
    <section className={`animate-fade-up rounded-xl border bg-surface overflow-hidden ${active ? 'border-brand/60 shadow-lg shadow-brand/10' : 'border-line'}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 bg-surface-2/60">
        <button onClick={() => setOpen(!open)} aria-label="Collapse" className="text-muted hover:text-fg">
          <ChevronDown size={18} className={`transition-transform ${open ? '' : '-rotate-90'}`} />
        </button>
        <h2 className="font-semibold">{isBacklog ? 'Backlog' : sprint.name}</h2>
        {active && (
          <span className="flex items-center gap-1.5 rounded-full bg-green-500/15 px-2 py-0.5 text-[11px] font-semibold text-green-500">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" /> Active
          </span>
        )}
        {range && <span className="flex items-center gap-1 text-xs text-muted"><CalendarDays size={13} /> {range}</span>}
        <span className="text-xs text-muted">{issues.length} issue{issues.length === 1 ? '' : 's'}</span>
        <span className="flex-1" />

        {(todoPts + progPts + donePts) > 0 && (
          <span className="flex items-center gap-1">
            <Chip color="#738496" value={todoPts} title="To do points" />
            <Chip color="#388bff" value={progPts} title="In progress points" />
            <Chip color="#22a06b" value={donePts} title="Done points" />
          </span>
        )}

        {sprint && canEdit && (
          <span className="flex items-center gap-1">
            {sprint.status === 'planned' && (
              <button
                onClick={() => onStart(sprint)}
                disabled={hasActive}
                title={hasActive ? 'Complete the active sprint first' : 'Start this sprint'}
                className="h-8 px-3 rounded-md bg-brand hover:bg-brand-hover text-white text-xs font-semibold flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play size={14} /> Start sprint
              </button>
            )}
            {active && (
              <button onClick={() => onComplete(sprint)} className="h-8 px-3 rounded-md bg-green-600 hover:bg-green-700 text-white text-xs font-semibold flex items-center gap-1">
                <Flag size={14} /> Complete sprint
              </button>
            )}
            <IconBtn title="Edit sprint" onClick={() => onEdit(sprint)}><Pencil size={15} /></IconBtn>
            {sprint.status === 'planned' && <IconBtn title="Delete sprint" danger onClick={() => onDelete(sprint)}><Trash2 size={15} /></IconBtn>}
          </span>
        )}
      </div>

      {sprint?.goal && (
        <p className="flex items-center gap-1.5 px-3 py-2 text-xs text-muted border-t border-line"><Target size={13} className="text-brand" /> {sprint.goal}</p>
      )}
      {active && issues.length > 0 && (
        <div className="h-1 bg-surface-2"><div className="h-full bg-linear-to-r from-blue-500 to-green-500 transition-all duration-700" style={{ width: `${percent}%` }} /></div>
      )}

      {open && (
        <>
          <Droppable droppableId={isBacklog ? 'backlog' : sprint._id}>
            {(provided, snapshot) => (
              <div ref={provided.innerRef} {...provided.droppableProps} className={`min-h-14 transition-colors ${snapshot.isDraggingOver ? 'bg-brand/10' : ''}`}>
                {issues.map((issue, index) => (
                  <BacklogRow key={issue._id} issue={issue} index={index} sprints={sprints} currentId={isBacklog ? 'backlog' : sprint._id} canEdit={canEdit} onMove={onMove} />
                ))}
                {issues.length === 0 && !snapshot.isDraggingOver && (
                  <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted">
                    <Inbox size={18} /> {isBacklog ? 'Your backlog is empty.' : 'Plan this sprint by dragging issues here.'}
                  </div>
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
          {canEdit && <div className="border-t border-line p-2"><QuickCreate label="Create issue" onCreate={onQuickCreate} /></div>}
        </>
      )}
    </section>
  );
}

