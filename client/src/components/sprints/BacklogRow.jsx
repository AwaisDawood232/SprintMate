import { Draggable } from '@hello-pangea/dnd';
import { useNavigate } from 'react-router-dom';
import Avatar from '../common/Avatar';
import { TypeIcon, PriorityIcon, StatusBadge } from '../issues/IssueBadges';

// One draggable issue row in the backlog or a sprint, with a "Move to" dropdown.
export default function BacklogRow({ issue, index, sprints, currentId, canEdit, onMove }) {
  const navigate = useNavigate();
  const epic = issue.parent?.type === 'epic' ? issue.parent : null;

  return (
    <Draggable draggableId={issue._id} index={index} isDragDisabled={!canEdit}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => navigate(`/issues/${issue._id}`)}
          className={`flex items-center gap-2 sm:gap-3 px-3 py-2.5 border-b border-line last:border-b-0 bg-surface cursor-pointer text-sm ${
            snapshot.isDragging ? 'shadow-2xl ring-2 ring-brand rounded-md' : 'hover:bg-surface-2'
          }`}
        >
          <TypeIcon type={issue.type} />
          <span className="hidden sm:block text-xs text-muted w-16 shrink-0 truncate">{issue.key}</span>
          <span className="flex-1 min-w-0 truncate">{issue.title}</span>
          {epic && <span className="hidden lg:block max-w-32 truncate rounded bg-violet-500/20 px-1.5 py-0.5 text-[11px] font-medium text-violet-400">{epic.title}</span>}
          <span className="hidden md:block"><PriorityIcon priority={issue.priority} /></span>
          <span className="hidden md:block"><StatusBadge status={issue.status} /></span>
          {issue.storyPoints != null && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-muted" title="Story points">{issue.storyPoints}</span>}
          {issue.assignee ? <Avatar user={issue.assignee} size={24} /> : <span className="h-6 w-6 shrink-0 rounded-full border border-dashed border-field" title="Unassigned" />}
          {canEdit && (
            <select
              value={currentId}
              title="Move to"
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onMove(issue._id, e.target.value)}
              className="h-7 w-24 sm:w-28 rounded border border-line bg-surface text-xs text-muted outline-none focus:border-brand"
            >
              <option value="backlog">Backlog</option>
              {sprints.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          )}
        </div>
      )}
    </Draggable>
  );
}


