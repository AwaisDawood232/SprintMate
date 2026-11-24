import { Draggable } from '@hello-pangea/dnd';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import Avatar from '../common/Avatar';
import { TypeIcon, PriorityIcon } from '../issues/IssueBadges';

// One draggable issue card on the board; click opens the issue page.
export default function BoardCard({ issue, index, canDrag }) {
  const navigate = useNavigate();
  const overdue = issue.dueDate && issue.status !== 'done' && new Date(issue.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

  return (
    <Draggable draggableId={issue._id} index={index} isDragDisabled={!canDrag}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => navigate(`/issues/${issue._id}`)}
          className={`rounded-lg border bg-surface p-3 text-sm cursor-pointer select-none transition-shadow ${
            snapshot.isDragging ? 'border-brand shadow-2xl rotate-1' : 'border-line hover:border-field shadow-sm'
          }`}
        >
          <p className="font-medium leading-snug break-words">{issue.title}</p>

          {issue.labels?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {issue.labels.slice(0, 3).map((l) => <span key={l} className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">{l}</span>)}
            </div>
          )}

          <div className="flex items-center gap-2 mt-3">
            <TypeIcon type={issue.type} size={15} />
            <span className="text-xs text-muted">{issue.key}</span>
            {issue.dueDate && (
              <span className={`flex items-center gap-1 text-[11px] ${overdue ? 'text-red-500 font-semibold' : 'text-muted'}`}>
                <CalendarDays size={12} /> {format(new Date(issue.dueDate), 'MMM d')}
              </span>
            )}
            <span className="flex-1" />
            {issue.storyPoints != null && <span className="rounded-full bg-surface-2 px-1.5 text-[11px] text-muted">{issue.storyPoints}</span>}
            <PriorityIcon priority={issue.priority} size={15} />
            {issue.assignee ? <Avatar user={issue.assignee} size={22} /> : <span className="h-[22px] w-[22px] rounded-full border border-dashed border-field" title="Unassigned" />}
          </div>
        </div>
      )}
    </Draggable>
  );
}

