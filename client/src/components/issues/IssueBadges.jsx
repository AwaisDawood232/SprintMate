import { Zap, Bookmark, CheckSquare, Bug, GitBranch, ChevronsUp, ChevronUp, Equal, ChevronDown, ChevronsDown } from 'lucide-react';
import { TYPE_META, STATUS_META, PRIORITY_META } from '../../utils/issue';

const TYPE_ICONS = { epic: Zap, story: Bookmark, task: CheckSquare, bug: Bug, subtask: GitBranch };
const PRIORITY_ICONS = { highest: ChevronsUp, high: ChevronUp, medium: Equal, low: ChevronDown, lowest: ChevronsDown };

// Small colored icon for an issue type.
export function TypeIcon({ type, size = 16 }) {
  const Icon = TYPE_ICONS[type] || CheckSquare;
  return (
    <span title={TYPE_META[type]?.label} style={{ color: TYPE_META[type]?.color }} className="inline-flex shrink-0">
      <Icon size={size} />
    </span>
  );
}

// Small colored arrow icon for a priority.
export function PriorityIcon({ priority, size = 16 }) {
  const Icon = PRIORITY_ICONS[priority] || Equal;
  return (
    <span title={PRIORITY_META[priority]?.label} style={{ color: PRIORITY_META[priority]?.color }} className="inline-flex shrink-0">
      <Icon size={size} />
    </span>
  );
}

// Colored pill showing an issue's status.
export function StatusBadge({ status }) {
  const meta = STATUS_META[status];
  return <span className={`whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold uppercase ${meta?.badge}`}>{meta?.label || status}</span>;
}


