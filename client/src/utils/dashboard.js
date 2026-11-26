import { ListTodo, BarChart3, Rocket, TrendingDown, Filter, Activity } from 'lucide-react';

// Name, description, icon and required setting ("project" or "filter") of every widget type.
export const WIDGET_TYPES = {
  assigned: { label: 'Assigned to me', desc: 'Your open issues across all projects', icon: ListTodo, tint: 'bg-blue-500/15 text-blue-500', needs: null },
  status: { label: 'Status overview', desc: 'Donut chart of issue statuses', icon: BarChart3, tint: 'bg-violet-500/15 text-violet-500', needs: 'project' },
  sprint: { label: 'Sprint progress', desc: 'Progress ring of the active sprint', icon: Rocket, tint: 'bg-emerald-500/15 text-emerald-500', needs: 'project' },
  burndown: { label: 'Burndown', desc: 'Ideal against remaining story points', icon: TrendingDown, tint: 'bg-orange-500/15 text-orange-500', needs: 'project' },
  filter: { label: 'Filter results', desc: 'Issues matching a saved filter', icon: Filter, tint: 'bg-pink-500/15 text-pink-500', needs: 'filter' },
  activity: { label: 'Activity stream', desc: 'Latest changes in a project', icon: Activity, tint: 'bg-amber-500/15 text-amber-500', needs: 'project' },
};

// Creates a short unique id for a new widget.
export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;


