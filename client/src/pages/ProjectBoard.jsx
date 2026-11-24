import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';
import { Search, Rocket, Info } from 'lucide-react';
import { differenceInCalendarDays } from 'date-fns';
import { listIssuesApi, updateIssueApi, createIssueApi } from '../api/issueApi';
import { listSprintsApi } from '../api/sprintApi';
import { getError } from '../api/authApi';
import { issueChanged } from '../features/issueSlice';
import { STATUSES, STATUS_META, TYPES, TYPE_META } from '../utils/issue';
import { toLocalDate, formatRange } from '../utils/sprint';
import BoardCard from '../components/board/BoardCard';
import QuickCreate from '../components/board/QuickCreate';
import Select from '../components/common/Select';
import ProgressRing from '../components/common/ProgressRing';
import Skeleton from '../components/common/Skeleton';

// Banner with the active sprint's name, goal, time left and progress ring.
function SprintBanner({ sprint, issues, projectId }) {
  const done = issues.filter((i) => i.status === 'done').length;
  const percent = issues.length ? Math.round((done / issues.length) * 100) : 0;
  const left = sprint.endDate ? differenceInCalendarDays(toLocalDate(sprint.endDate), new Date()) : null;

  return (
    <div className="animate-fade-up relative overflow-hidden rounded-xl bg-linear-to-r from-blue-700 via-indigo-600 to-violet-600 p-4 text-white flex items-center gap-4">
      <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10 animate-float" />
      <ProgressRing percent={percent} size={64} stroke={7} color="#ffffff" track="rgba(255,255,255,0.25)">{percent}%</ProgressRing>
      <div className="relative min-w-0 flex-1">
        <p className="flex items-center gap-2 font-semibold"><Rocket size={16} /> {sprint.name}<span className="text-xs font-normal text-white/70">{formatRange(sprint)}</span></p>
        {sprint.goal && <p className="text-sm text-white/80 truncate">{sprint.goal}</p>}
        <p className="text-xs text-white/70 mt-1">
          {done}/{issues.length} issues done
          {left !== null && ` · ${left >= 0 ? `${left} day${left === 1 ? '' : 's'} left` : `${-left} day${left === -1 ? '' : 's'} overdue`}`}
        </p>
      </div>
      <Link to={`/projects/${projectId}/backlog`} className="relative hidden sm:block rounded-md bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25">Manage sprint</Link>
    </div>
  );
}

// Board tab: drag issues of the active sprint between status columns.
export default function ProjectBoard() {
  const { project } = useOutletContext();
  const dispatch = useDispatch();
  const version = useSelector((s) => s.issues.version);
  const canEdit = project.myRole !== 'viewer';
  const [issues, setIssues] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', assignee: '', type: '' });
  const active = sprints.find((s) => s.status === 'active');

  // Updates one filter value.
  const setFilter = (name, value) => setFilters((f) => ({ ...f, [name]: value }));

  // Loads issues and sprints on open and whenever an issue changes elsewhere.
  useEffect(() => {
    let cancelled = false;
    Promise.all([listIssuesApi(project._id), listSprintsApi(project._id)])
      .then(([i, s]) => { if (!cancelled) { setIssues(i.data.issues); setSprints(s.data.sprints); } })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [project._id, version]);

  // Applies the active sprint, search and filters; epics stay off the board.
  const visible = useMemo(() => issues.filter((i) => {
    if (i.type === 'epic') return false;
    if (active && i.sprint !== active._id) return false;
    if (filters.type && i.type !== filters.type) return false;
    if (filters.assignee === 'unassigned' && i.assignee) return false;
    if (filters.assignee && filters.assignee !== 'unassigned' && i.assignee?._id !== filters.assignee) return false;
    if (filters.q && !`${i.title} ${i.key}`.toLowerCase().includes(filters.q.toLowerCase())) return false;
    return true;
  }), [issues, active, filters]);

  // Moves the card instantly, saves the new status, and undoes the move if saving fails.
  const handleDragEnd = async ({ draggableId, source, destination }) => {
    if (!destination || destination.droppableId === source.droppableId) return;
    const previous = issues;
    const status = destination.droppableId;

    setIssues((list) => list.map((i) => (i._id === draggableId ? { ...i, status } : i)));
    try {
      await updateIssueApi(draggableId, { status });
      dispatch(issueChanged());
    } catch (err) {
      setIssues(previous);
      toast.error(getError(err));
    }
  };

  // Creates a task directly inside a column (and inside the active sprint).
  const quickCreate = async (status, title) => {
    try {
      const { data } = await createIssueApi(project._id, { title, type: 'task', status, sprint: active?._id });
      setIssues((list) => [data.issue, ...list]);
      dispatch(issueChanged());
      toast.success(`${data.issue.key} created`);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  if (loading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{STATUSES.map((s) => <Skeleton key={s} className="h-64" />)}</div>;
  }

  return (
    <div className="space-y-4">
      {active ? (
        <SprintBanner sprint={active} projectId={project._id} issues={issues.filter((i) => i.sprint === active._id && i.type !== 'epic')} />
      ) : (
        <div className="animate-fade-up flex items-start gap-3 rounded-xl border border-dashed border-line bg-surface p-4 text-sm text-muted">
          <Info size={18} className="text-brand shrink-0 mt-0.5" />
          <p>No active sprint, so every issue is shown. <Link to={`/projects/${project._id}/backlog`} className="text-brand hover:underline">Plan and start a sprint</Link> to focus the board.</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={filters.q}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search board"
            className="w-full h-10 rounded-md border border-field bg-transparent pl-9 pr-3 text-sm text-fg placeholder:text-muted outline-none focus:border-brand"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:w-96">
          <Select value={filters.assignee} onChange={(e) => setFilter('assignee', e.target.value)}>
            <option value="">Everyone</option>
            <option value="unassigned">Unassigned</option>
            {project.members.map((m) => <option key={m.user._id} value={m.user._id}>{m.user.name}</option>)}
          </Select>
          <Select value={filters.type} onChange={(e) => setFilter('type', e.target.value)}>
            <option value="">All types</option>
            {TYPES.filter((t) => t !== 'epic').map((t) => <option key={t} value={t}>{TYPE_META[t].label}</option>)}
          </Select>
        </div>
        {!canEdit && <p className="text-xs text-muted self-center">Viewers can look but not move cards.</p>}
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
          {STATUSES.map((status, col) => {
            const cards = visible.filter((i) => i.status === status);
            const points = cards.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
            return (
              <div
                key={status}
                style={{ animationDelay: `${col * 80}ms` }}
                className="animate-fade-up w-72 lg:w-auto lg:flex-1 lg:min-w-56 shrink-0 snap-start rounded-xl bg-surface-2 p-2 flex flex-col"
              >
                <div className="flex items-center justify-between px-2 py-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">
                    <span className="h-2 w-2 rounded-full" style={{ background: STATUS_META[status].bar }} />
                    {STATUS_META[status].label} <span className="font-semibold">{cards.length}</span>
                  </h3>
                  {points > 0 && <span className="rounded-full bg-surface px-2 text-[11px] text-muted" title="Story points">{points}</span>}
                </div>

                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 min-h-24 space-y-2 rounded-lg p-1 transition-colors ${snapshot.isDraggingOver ? 'bg-brand/10' : ''}`}
                    >
                      {cards.map((issue, index) => <BoardCard key={issue._id} issue={issue} index={index} canDrag={canEdit} />)}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

                {canEdit && <div className="mt-1"><QuickCreate onCreate={(t) => quickCreate(status, t)} /></div>}
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}