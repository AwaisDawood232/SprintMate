import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { updateProjectApi, deleteProjectApi } from '../api/projectApi';
import { getError } from '../api/authApi';
import { upsertProject, removeProject } from '../features/projectSlice';
import MemberManager from '../components/projects/MemberManager';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

// Settings tab: edit details, manage members and delete the project.
export default function ProjectSettings() {
  const { project, setProject } = useOutletContext();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAdmin = project.myRole === 'admin';
  const [form, setForm] = useState({ name: project.name, description: project.description, lead: project.lead?._id || '' });
  const [saving, setSaving] = useState(false);

  // Stores a fresh project in both the page state and the Redux list.
  const syncProject = (updated) => {
    setProject(updated);
    dispatch(upsertProject(updated));
  };

  // Saves the edited project details.
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateProjectApi(project._id, form);
      syncProject(data.project);
      toast.success('Project updated');
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Deletes the project after the admin confirms.
  const handleDelete = async () => {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) return;
    try {
      await deleteProjectApi(project._id);
      dispatch(removeProject(project._id));
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err) {
      toast.error(getError(err));
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <section className="rounded-lg border border-line bg-surface p-4 sm:p-5">
        <h2 className="font-semibold mb-4">Details</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" required disabled={!isAdmin} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Key" disabled value={project.key} />
          <label className="block">
            <span className="block text-xs font-semibold text-muted mb-1">Description</span>
            <textarea
              rows={3}
              maxLength={500}
              disabled={!isAdmin}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-md border border-field bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-brand focus:ring-2 focus:ring-brand/30 disabled:opacity-60"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-muted mb-1">Project lead</span>
            <select
              disabled={!isAdmin}
              value={form.lead}
              onChange={(e) => setForm({ ...form, lead: e.target.value })}
              className="w-full h-10 rounded-md border border-field bg-surface px-3 text-sm text-fg outline-none focus:border-brand disabled:opacity-60"
            >
              {project.members.map((m) => <option key={m.user._id} value={m.user._id}>{m.user.name}</option>)}
            </select>
          </label>
          {isAdmin ? <Button type="submit" loading={saving}>Save changes</Button> : <p className="text-xs text-muted">Only project admins can edit these details.</p>}
        </form>
      </section>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-5">
        <h2 className="font-semibold mb-4">Members</h2>
        <MemberManager project={project} onChange={syncProject} />
      </section>

      {isAdmin && (
        <section className="rounded-lg border border-red-500/50 bg-surface p-4 sm:p-5">
          <h2 className="font-semibold text-red-500">Danger zone</h2>
          <p className="text-sm text-muted mt-1 mb-4">Deleting a project removes it for every member.</p>
          <Button variant="danger" onClick={handleDelete}>Delete project</Button>
        </section>
      )}
    </div>
  );
}

