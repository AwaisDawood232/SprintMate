import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { createIssueApi, listIssuesApi } from '../../api/issueApi';
import { getError } from '../../api/authApi';
import { issueChanged } from '../../features/issueSlice';
import { TYPES, PRIORITIES, TYPE_META, PRIORITY_META } from '../../utils/issue';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';

// Popup form for creating an issue (pass `project` to lock it to one project).
export default function CreateIssueModal({ project, defaultType = 'task', defaultParent = '', onClose, onCreated }) {
  const dispatch = useDispatch();
  const projects = useSelector((s) => s.projects.items);
  const writable = projects.filter((p) => p.myRole !== 'viewer');
  const [projectId, setProjectId] = useState(project?._id || writable[0]?._id || '');
  const active = project || writable.find((p) => p._id === projectId);

  const [form, setForm] = useState({
    type: defaultType, title: '', description: '', priority: 'medium',
    assignee: '', parent: defaultParent, labels: '', storyPoints: '', dueDate: '',
  });
  const [existing, setExisting] = useState([]);
  const [loading, setLoading] = useState(false);
  const needsParent = form.type !== 'epic';

  // Updates one form field.
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // Loads the project's issues so a parent (epic or story/task/bug) can be picked.
  useEffect(() => {
    if (!active?._id || !needsParent) return;
    let cancelled = false;
    listIssuesApi(active._id).then(({ data }) => { if (!cancelled) setExisting(data.issues); }).catch(() => {});
    return () => { cancelled = true; };
  }, [active?._id, needsParent]);

  const parentOptions = existing.filter((i) => (form.type === 'subtask' ? ['story', 'task', 'bug'].includes(i.type) : i.type === 'epic'));

  // Switches the project and clears fields that depend on it.
  const handleProject = (id) => {
    setProjectId(id);
    setForm((f) => ({ ...f, assignee: '', parent: '' }));
  };

  // Switches the issue type and clears the parent because the allowed parents change.
  const handleType = (type) => setForm((f) => ({ ...f, type, parent: '' }));

  // Sends the new issue to the server.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.type === 'subtask' && !form.parent) return toast.error('Choose the parent issue for this subtask');

    setLoading(true);
    try {
      const { data } = await createIssueApi(active._id, {
        title: form.title,
        description: form.description,
        type: form.type,
        priority: form.priority,
        assignee: form.assignee || undefined,
        parent: form.parent || undefined,
        labels: form.labels.split(',').map((l) => l.trim()).filter(Boolean),
        storyPoints: form.storyPoints === '' ? undefined : Number(form.storyPoints),
        dueDate: form.dueDate || undefined,
      });
      toast.success(`${data.issue.key} created`);
      dispatch(issueChanged());
      onCreated?.(data.issue);
      onClose();
    } catch (err) {
      toast.error(getError(err));
      setLoading(false);
    }
  };

  if (!active) {
    return (
      <Modal title="Create issue" onClose={onClose}>
        <p className="text-sm text-muted">You need a project where you are an admin or member before you can create issues. Create a project first.</p>
      </Modal>
    );
  }

  return (
    <Modal title="Create issue" onClose={onClose} width="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!project && (
            <Select label="Project" value={projectId} onChange={(e) => handleProject(e.target.value)}>
              {writable.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.key})</option>)}
            </Select>
          )}
          <Select label="Issue type" value={form.type} onChange={(e) => handleType(e.target.value)}>
            {TYPES.map((t) => <option key={t} value={t}>{TYPE_META[t].label}</option>)}
          </Select>
        </div>

        <Input label="Summary" required maxLength={200} placeholder="What needs to be done?" value={form.title} onChange={(e) => set('title', e.target.value)} />

        <label className="block">
          <span className="block text-xs font-semibold text-muted mb-1">Description</span>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className="w-full rounded-md border border-field bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
        </label>

        {needsParent && (
          <Select label={form.type === 'subtask' ? 'Parent issue (required)' : 'Epic (optional)'} value={form.parent} onChange={(e) => set('parent', e.target.value)}>
            <option value="">{form.type === 'subtask' ? 'Choose a parent...' : 'No epic'}</option>
            {parentOptions.map((i) => <option key={i._id} value={i._id}>{i.key} {i.title}</option>)}
          </Select>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Priority" value={form.priority} onChange={(e) => set('priority', e.target.value)}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
          </Select>
          <Select label="Assignee" value={form.assignee} onChange={(e) => set('assignee', e.target.value)}>
            <option value="">Unassigned</option>
            {active.members.map((m) => <option key={m.user._id} value={m.user._id}>{m.user.name}</option>)}
          </Select>
          <Input label="Labels (comma separated)" placeholder="frontend, urgent" value={form.labels} onChange={(e) => set('labels', e.target.value)} />
          <Input label="Story points" type="number" min="0" max="1000" value={form.storyPoints} onChange={(e) => set('storyPoints', e.target.value)} />
          <Input label="Due date" type="date" value={form.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Create</Button>
        </div>
      </form>
    </Modal>
  );
}


