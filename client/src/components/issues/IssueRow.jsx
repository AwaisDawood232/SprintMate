import { Link } from 'react-router-dom';
import Avatar from '../common/Avatar';
import { TypeIcon, PriorityIcon, StatusBadge } from './IssueBadges';

// One clickable row in an issue list.
export default function IssueRow({ issue, showProject = false }) {
  return (
    <Link to={`/issues/${issue._id}`} className="flex items-center gap-3 px-3 py-2.5 hover:bg-surface-2 transition">
      <TypeIcon type={issue.type} />
      <span className="text-xs text-muted w-20 shrink-0 truncate">{issue.key}</span>
      <span className="flex-1 min-w-0 text-sm truncate">{issue.title}</span>
      {showProject && <span className="hidden md:block text-xs text-muted truncate max-w-32">{issue.project?.name}</span>}
      <span className="hidden sm:block"><PriorityIcon priority={issue.priority} /></span>
      <StatusBadge status={issue.status} />
      {issue.assignee ? <Avatar user={issue.assignee} size={24} /> : <span className="h-6 w-6 shrink-0 rounded-full border border-dashed border-field" title="Unassigned" />}
    </Link>
  );
}

