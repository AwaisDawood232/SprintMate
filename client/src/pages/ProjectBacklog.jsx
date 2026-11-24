import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';
import { Plus, Search, Layers } from 'lucide-react';
import { listSprintsApi, createSprintApi, deleteSprintApi } from '../api/sprintApi';
import { listIssuesApi, updateIssueApi, createIssueApi } from '../api/issueApi';
import { getError } from '../api/authApi';
import { issueChanged } from '../features/issueSlice';
import SprintCard from '../components/sprints/SprintCard';
import SprintModal from '../components/sprints/SprintModal';
import CompleteSprintModal from '../components/sprints/CompleteSprintModal';
import Confetti from '../components/common/Confetti';
import Skeleton from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';

// Backlog tab: plan sprints by dragging issues, then start and complete them.
export default function ProjectBacklog() {
  const { project } = useOutletContext();
  const dispatch = useDispatch();
  const version = useSelector((s) => s.issues.version);
  const canEdit = project.myRole !== 'viewer';
  const [sprints, setSprints] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [starting, setStarting] = useState(null);
  const [editing, setEditing] = useState(null);
  const [completing, setCompleting] = useState(null);
  const [confetti, setConfetti] = useState(false);

  // Loads sprints and issues together.
  const load = useCallback(async () => {
    try {
      const [s, i] = await Promise.all([listSprintsApi(project._id), listIssuesApi(project._id)]);
      setSprints(s.data.sprints);
      setIssues(i.data.issues);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setLoading(false);
    }
  }, [project._id]);

// Reloads on open and whenever an issue changes anywhere.
useEffect(() => {
  const timer = setTimeout(() => {
    load();
  }, 0);

  return () => clearTimeout(timer);
}, [load, version]);

  // Tells every page to refresh its data.
  const refresh = () => dispatch(issueChanged());

  const needle = search.trim().toLowerCase();
  const work = issues.filter((i) => i.type !== 'epic' && (!needle || `${i.title} ${i.key}`.toLowerCase().includes(needle)));
  const running = sprints.filter((s) => s.status !== 'completed').sort((a, b) => (a.status === 'active' ? -1 : b.status === 'active' ? 1 : 0));
  const hasActive = running.some((s) => s.status === 'active');
  const planned = running.filter((s) => s.status === 'planned');

  // Moves an issue to a sprint (or the backlog) instantly and undoes it if saving fails.
  const moveIssue = async (issueId, target) => {
    const sprint = target === 'backlog' ? null : target;
    const previous = issues;
    setIssues((list) => list.map((i) => (i._id === issueId ? { ...i, sprint } : i)));
    try {
      await updateIssueApi(issueId, { sprint });
      refresh();
    } catch (err) {
      setIssues(previous);
      toast.error(getError(err));
    }
  };

  // Handles a finished drag between two lists.
  const handleDragEnd = ({ draggableId, source, destination }) => {
    if (!destination || destination.droppableId === source.droppableId) return;
    moveIssue(draggableId, destination.droppableId);
  };

  // Creates a task directly inside a sprint or the backlog.
  const quickCreate = async (sprintId, title) => {
    try {
      const { data } = await createIssueApi(project._id, { title, type: 'task', sprint: sprintId || undefined });
      toast.success(`${data.issue.key} created`);
      refresh();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Creates a new planned sprint.
  const handleCreateSprint = async () => {
    try {
      const { data } = await createSprintApi(project._id);
      toast.success(`${data.sprint.name} created`);
      refresh();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Deletes a planned sprint after confirmation.
  const handleDelete = async (sprint) => {
    if (!window.confirm(`Delete ${sprint.name}? Its issues go back to the backlog.`)) return;
    try {
      await deleteSprintApi(sprint._id);
      refresh();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Shows a message after a sprint was started or edited.
  const handleSaved = (message) => {
    toast.success(message);
    refresh();
  };

  // Celebrates after a sprint was completed.
  const handleCompleted = () => {
    setConfetti(true);
    toast.success('Sprint completed. Great work, team!');
    refresh();
  };

  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-32" /><Skeleton className="h-48" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search backlog"
            className="w-full h-10 rounded-md border border-field bg-transparent pl-9 pr-3 text-sm text-fg placeholder:text-muted outline-none focus:border-brand"
          />
        </div>
        <span className="flex-1" />
        {canEdit && (
          <button onClick={handleCreateSprint} className="h-10 px-4 rounded-md border border-field text-sm font-semibold flex items-center justify-center gap-1 hover:bg-surface-2 transition">
            <Plus size={18} /> Create sprint
          </button>
        )}
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="space-y-4">
          {running.length === 0 && (
            <EmptyState icon={Layers} title="No sprints yet" text="Create a sprint, drag issues into it and start it when the team is ready." />
          )}
          {running.map((s) => (
            <SprintCard
              key={s._id}
              sprint={s}
              issues={work.filter((i) => i.sprint === s._id)}
              sprints={running.filter((x) => x._id !== s._id)}
              hasActive={hasActive}
              canEdit={canEdit}
              onMove={moveIssue}
              onQuickCreate={(title) => quickCreate(s._id, title)}
              onStart={setStarting}
              onComplete={setCompleting}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
          ))}
          <SprintCard
            sprint={null}
            issues={work.filter((i) => !i.sprint)}
            sprints={running}
            hasActive={hasActive}
            canEdit={canEdit}
            onMove={moveIssue}
            onQuickCreate={(title) => quickCreate(null, title)}
          />
        </div>
      </DragDropContext>

      {starting && <SprintModal mode="start" sprint={starting} issueCount={issues.filter((i) => i.sprint === starting._id).length} onClose={() => setStarting(null)} onSaved={handleSaved} />}
      {editing && <SprintModal mode="edit" sprint={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />}
      {completing && (
        <CompleteSprintModal
          sprint={completing}
          issues={issues.filter((i) => i.sprint === completing._id && i.type !== 'epic')}
          planned={planned}
          onClose={() => setCompleting(null)}
          onSaved={handleCompleted}
        />
      )}
      {confetti && <Confetti onDone={() => setConfetti(false)} />}
    </div>
  );
}