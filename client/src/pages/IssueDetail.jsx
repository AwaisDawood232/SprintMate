import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import { getIssueApi, updateIssueApi, deleteIssueApi, listIssuesApi } from '../api/issueApi';
import { getProjectApi } from '../api/projectApi';
import { getError } from '../api/authApi';
import { issueChanged } from '../features/issueSlice';
import { TypeIcon } from '../components/issues/IssueBadges';
import IssueRow from '../components/issues/IssueRow';
import IssueFields from '../components/issues/IssueFields';
import IssueActivity from '../components/issues/IssueActivity';
import CreateIssueModal from '../components/issues/CreateIssueModal';

// Description block: click to edit, then save or cancel.
function Description({ value, canEdit, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  // Saves the edited description and closes the editor.
  const handleSave = () => {
    if (draft !== value) onSave(draft);
    setEditing(false);
  };

  if (!editing) {
    return (
      <div
        onClick={() => { if (canEdit) { setDraft(value); setEditing(true); } }}
        className={`rounded-md p-2 -m-2 text-sm whitespace-pre-wrap break-words ${canEdit ? 'cursor-text hover:bg-surface-2' : ''} ${value ? '' : 'text-muted'}`}
      >
        {value || (canEdit ? 'Add a description...' : 'No description')}
      </div>
    );
  }

  return (
    <div>
      <textarea
        autoFocus
        rows={6}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="w-full rounded-md border border-brand bg-surface px-3 py-2 text-sm text-fg outline-none ring-2 ring-brand/30"
      />
      <div className="flex gap-2 mt-2">
        <button onClick={handleSave} className="h-8 px-3 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold">Save</button>
        <button onClick={() => setEditing(false)} className="h-8 px-3 rounded-md text-sm hover:bg-surface-2">Cancel</button>
      </div>
    </div>
  );
}

// Issue page: title, description, child issues, activity and the details panel.
export default function IssueDetail() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const me = useSelector((s) => s.auth.user);
  const version = useSelector((s) => s.issues.version);
  const [issue, setIssue] = useState(null);
  const [project, setProject] = useState(null);
  const [children, setChildren] = useState([]);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  // Loads the issue, its project and its child issues (reloads when anything changes).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await getIssueApi(issueId);
        const [proj, kids] = await Promise.all([
          getProjectApi(data.issue.project),
          listIssuesApi(data.issue.project, { parent: data.issue._id }),
        ]);
        if (cancelled) return;
        setIssue(data.issue);
        setProject(proj.data.project);
        setChildren(kids.data.issues);
        setError('');
      } catch (err) {
        if (!cancelled) setError(getError(err));
      }
    })();
    return () => { cancelled = true; };
  }, [issueId, version]);

  // Stores an updated issue and tells other lists to refresh.
  const applyIssue = (updated) => {
    setIssue(updated);
    dispatch(issueChanged());
  };

  // Saves a partial change (like { status: 'done' }) to the server.
  const save = async (patch) => {
    try {
      const { data } = await updateIssueApi(issue._id, patch);
      applyIssue(data.issue);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Saves the title when the user leaves the field (empty titles are ignored).
  const commitTitle = (value) => {
    const title = value.trim();
    if (title && title !== issue.title) save({ title });
  };

  // Deletes the issue after confirmation.
  const handleDelete = async () => {
    if (!window.confirm(`Delete ${issue.key}? This cannot be undone.`)) return;
    try {
      await deleteIssueApi(issue._id);
      dispatch(issueChanged());
      toast.success('Issue deleted');
      navigate(`/projects/${project._id}/issues`);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  if (error) {
    return (
      <div className="rounded-lg border border-line bg-surface py-14 text-center">
        <p className="font-semibold">{error}</p>
        <Link to="/issues" className="text-brand text-sm hover:underline">Back to your work</Link>
      </div>
    );
  }
  if (!issue || !project) return <p className="text-sm text-muted">Loading issue...</p>;

  const canEdit = project.myRole !== 'viewer';
  const canDelete = project.myRole === 'admin' || issue.reporter?._id === me._id;
  const childLabel = issue.type === 'epic' ? 'Child issues' : 'Subtasks';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted flex flex-wrap items-center gap-1 min-w-0">
          <Link to="/projects" className="hover:underline">Projects</Link> /
          <Link to={`/projects/${project._id}/issues`} className="hover:underline">{project.name}</Link> /
          {issue.parent && <><Link to={`/issues/${issue.parent._id}`} className="hover:underline">{issue.parent.key}</Link> /</>}
          <span className="flex items-center gap-1 text-fg"><TypeIcon type={issue.type} size={14} /> {issue.key}</span>
        </p>
        {canDelete && (
          <button onClick={handleDelete} className="p-2 rounded-md text-muted hover:bg-surface-2 hover:text-red-500" aria-label="Delete issue"><Trash2 size={18} /></button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6 min-w-0">
          <input
            key={issue.title}
            defaultValue={issue.title}
            readOnly={!canEdit}
            maxLength={200}
            onBlur={(e) => commitTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
            className="w-full text-xl sm:text-2xl font-bold bg-transparent rounded-md px-2 py-1 -mx-2 text-fg outline-none hover:bg-surface-2 focus:bg-surface focus:ring-2 focus:ring-brand/40"
          />

          <section>
            <h2 className="font-semibold mb-2">Description</h2>
            <Description key={issue.updatedAt} value={issue.description} canEdit={canEdit} onSave={(description) => save({ description })} />
          </section>

          {issue.type !== 'subtask' && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold">{childLabel} ({children.length})</h2>
                {canEdit && (
                  <button onClick={() => setShowCreate(true)} className="h-8 px-2 rounded-md text-sm text-brand hover:bg-surface-2 flex items-center gap-1">
                    <Plus size={16} /> Add
                  </button>
                )}
              </div>
              {children.length > 0 ? (
                <div className="rounded-lg border border-line bg-surface divide-y divide-line">
                  {children.map((c) => <IssueRow key={c._id} issue={c} />)}
                </div>
              ) : (
                <p className="text-sm text-muted">No {childLabel.toLowerCase()} yet.</p>
              )}
            </section>
          )}

          <IssueActivity issue={issue} projectRole={project.myRole} canComment={canEdit} onChange={applyIssue} />
        </div>

        <IssueFields issue={issue} project={project} canEdit={canEdit} onChange={save} />
      </div>

      {showCreate && (
        <CreateIssueModal
          project={project}
          defaultType={issue.type === 'epic' ? 'story' : 'subtask'}
          defaultParent={issue._id}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  );
}


