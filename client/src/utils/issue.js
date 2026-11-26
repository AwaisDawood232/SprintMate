export const TYPES = ['epic', 'story', 'task', 'bug', 'subtask'];
export const STATUSES = ['todo', 'in_progress', 'in_review', 'done'];
export const PRIORITIES = ['highest', 'high', 'medium', 'low', 'lowest'];

// Display name and color of each issue type.
export const TYPE_META = {
  epic: { label: 'Epic', color: '#904ee2' },
  story: { label: 'Story', color: '#22a06b' },
  task: { label: 'Task', color: '#388bff' },
  bug: { label: 'Bug', color: '#e5493a' },
  subtask: { label: 'Subtask', color: '#6e9bd8' },
};

// Display name, badge style and chart color of each status.
export const STATUS_META = {
  todo: { label: 'To Do', badge: 'bg-slate-500/25 text-fg', bar: '#738496' },
  in_progress: { label: 'In Progress', badge: 'bg-blue-500/20 text-blue-500', bar: '#388bff' },
  in_review: { label: 'In Review', badge: 'bg-amber-500/20 text-amber-500', bar: '#e2a512' },
  done: { label: 'Done', badge: 'bg-green-500/20 text-green-500', bar: '#22a06b' },
};

// Display name and color of each priority.
export const PRIORITY_META = {
  highest: { label: 'Highest', color: '#e5493a' },
  high: { label: 'High', color: '#f15b50' },
  medium: { label: 'Medium', color: '#e97f33' },
  low: { label: 'Low', color: '#2a8ae0' },
  lowest: { label: 'Lowest', color: '#388bff' },
};


// Readable names for issue fields shown in history and activity text.
export const FIELD_LABELS = { storyPoints: 'story points', dueDate: 'due date', startDate: 'start date', parent: 'epic/parent' };

// Turns a stored history value into readable text.
export const prettyValue = (field, value) => {
  if (!value) return 'None';
  if (field === 'status') return STATUS_META[value]?.label || value;
  if (field === 'priority') return PRIORITY_META[value]?.label || value;
  return value;
};

