import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createProject } from '../../features/projectSlice';
import { suggestKey } from '../../utils/project';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';

// Popup form for creating a new project.
export default function CreateProjectModal({ onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [keyEdited, setKeyEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  // Updates the name and auto-suggests a key until the user edits the key.
  const handleName = (value) => {
    setName(value);
    if (!keyEdited) setKey(suggestKey(value));
  };

  // Keeps the key uppercase and limited to letters and numbers.
  const handleKey = (value) => {
    setKeyEdited(true);
    setKey(value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10));
  };

  // Creates the project and opens it.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await dispatch(createProject({ name, key, description }));
    setLoading(false);

    if (createProject.rejected.match(result)) return toast.error(result.payload);
    toast.success('Project created');
    onClose();
    navigate(`/projects/${result.payload._id}`);
  };

  return (
    <Modal title="Create project" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Name" required placeholder="e.g. Mobile App" value={name} onChange={(e) => handleName(e.target.value)} />
        <div>
          <Input label="Key" required minLength={2} placeholder="e.g. MA" value={key} onChange={(e) => handleKey(e.target.value)} />
          <p className="text-xs text-muted mt-1">Issues will be numbered like {key || 'KEY'}-1, {key || 'KEY'}-2. The key cannot be changed later.</p>
        </div>
        <label className="block">
          <span className="block text-xs font-semibold text-muted mb-1">Description</span>
          <textarea
            rows={3}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this project about?"
            className="w-full rounded-md border border-field bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Create project</Button>
        </div>
      </form>
    </Modal>
  );
}

