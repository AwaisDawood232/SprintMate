import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Plus, Search, ListTodo } from 'lucide-react';
import { listIssuesApi } from '../api/issueApi';
import { STATUSES, TYPES, STATUS_META, TYPE_META } from '../utils/issue';
import IssueRow from '../components/issues/IssueRow';
import CreateIssueModal from '../components/issues/CreateIssueModal';
import Select from '../components/common/Select';

// Issues tab of a project: searchable, filterable list of all its issues.
export default function ProjectIssues() {
  const { project } = useOutletContext();
  const version = useSelector((s) => s.issues.version);
  const [filters, setFilters] = useState({ q: '', status: '', type: '', assignee: '' });
  const [debouncedQ, setDebouncedQ] = useState('');
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const canCreate = project.myRole !== 'viewer';

  // Updates one filter value.
  const setFilter = (name, value) => setFilters((f) => ({ ...f, [name]: value }));

  // Waits 300ms after typing before searching.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(filters.q), 300);
    return () => clearTimeout(t);
  }, [filters.q]);

  // Loads issues whenever the filters change or any issue changes.
  useEffect(() => {
    let cancelled = false;
    // setLoading(true);
    listIssuesApi(project._id, { q: debouncedQ, status: filters.status, type: filters.type, assignee: filters.assignee })
      .then(({ data }) => { if (!cancelled) setIssues(data.issues); })
      .catch(() => { if (!cancelled) setIssues([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [project._id, debouncedQ, filters.status, filters.type, filters.assignee, version]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-end gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={filters.q}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search by title or key"
            className="w-full h-10 rounded-md border border-field bg-transparent pl-9 pr-3 text-sm text-fg placeholder:text-muted outline-none focus:border-brand"
          />
        </div>
        <div className="grid grid-cols-3 gap-2 lg:w-120">
          <Select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
          </Select>
          <Select value={filters.type} onChange={(e) => setFilter('type', e.target.value)}>
            <option value="">All types</option>
            {TYPES.map((t) => <option key={t} value={t}>{TYPE_META[t].label}</option>)}
          </Select>
          <Select value={filters.assignee} onChange={(e) => setFilter('assignee', e.target.value)}>
            <option value="">Anyone</option>
            <option value="me">Assigned to me</option>
            <option value="unassigned">Unassigned</option>
            {project.members.map((m) => <option key={m.user._id} value={m.user._id}>{m.user.name}</option>)}
          </Select>
        </div>
        {canCreate && (
          <button onClick={() => setShowCreate(true)} className="h-10 px-4 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center justify-center gap-1 lg:ml-auto">
            <Plus size={18} /> Create issue
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading issues...</p>
      ) : issues.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface py-14 px-4 text-center">
          <div className="mx-auto mb-4 h-14 w-14 rounded-xl bg-brand/15 text-brand flex items-center justify-center"><ListTodo size={28} /></div>
          <p className="font-semibold">No issues found</p>
          <p className="text-sm text-muted mt-1">{canCreate ? 'Create the first issue for this project.' : 'Nothing matches these filters.'}</p>
        </div>
      ) : (
        <div className="rounded-lg border border-line bg-surface divide-y divide-line">
          {issues.map((i) => <IssueRow key={i._id} issue={i} />)}
        </div>
      )}

      {showCreate && <CreateIssueModal project={project} onClose={() => setShowCreate(false)} />}
    </div>
  );
}
