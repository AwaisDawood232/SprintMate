import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { listFiltersApi } from '../../api/searchApi';
import { WIDGET_TYPES } from '../../utils/dashboard';
import Modal from '../common/Modal';
import Select from '../common/Select';
import Button from '../common/Button';

// Popup to choose a widget type and (when needed) the project or saved filter it should show.
export default function AddWidgetModal({ onAdd, onClose }) {
  const projects = useSelector((s) => s.projects.items);
  const [type, setType] = useState('');
  const [projectId, setProjectId] = useState(projects[0]?._id || '');
  const [filters, setFilters] = useState([]);
  const [filterId, setFilterId] = useState('');
  const needs = WIDGET_TYPES[type]?.needs;

  // Loads the saved filters so a filter widget can point at one.
  useEffect(() => {
    listFiltersApi()
      .then(({ data }) => { setFilters(data.filters); setFilterId(data.filters[0]?._id || ''); })
      .catch(() => {});
  }, []);

  const valid = type && (needs === 'project' ? projectId : needs === 'filter' ? filterId : true);

  // Sends the chosen widget back to the dashboard and closes the popup.
  const handleAdd = () => {
    const config = needs === 'project' ? { projectId } : needs === 'filter' ? { filterId } : {};
    onAdd(type, config);
    onClose();
  };

  return (
    <Modal title="Add widget" onClose={onClose} width="max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {Object.entries(WIDGET_TYPES).map(([id, meta]) => {
          const Icon = meta.icon;
          return (
            <button
              type="button"
              key={id}
              onClick={() => setType(id)}
              className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${type === id ? 'border-brand bg-brand/10 ring-2 ring-brand/30' : 'border-line hover:bg-surface-2'}`}
            >
              <span className={`h-9 w-9 shrink-0 rounded-lg flex items-center justify-center ${meta.tint}`}><Icon size={18} /></span>
              <span>
                <span className="block text-sm font-semibold">{meta.label}</span>
                <span className="block text-xs text-muted">{meta.desc}</span>
              </span>
            </button>
          );
        })}
      </div>

      {needs === 'project' && (
        <div className="mt-4">
          {projects.length === 0 ? (
            <p className="text-sm text-muted">You need a project first. <Link to="/projects" onClick={onClose} className="text-brand hover:underline">Create one</Link>.</p>
          ) : (
            <Select label="Project" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.key})</option>)}
            </Select>
          )}
        </div>
      )}

      {needs === 'filter' && (
        <div className="mt-4">
          {filters.length === 0 ? (
            <p className="text-sm text-muted">You have no saved filters yet. <Link to="/filters" onClick={onClose} className="text-brand hover:underline">Create and save one</Link>.</p>
          ) : (
            <Select label="Saved filter" value={filterId} onChange={(e) => setFilterId(e.target.value)}>
              {filters.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
            </Select>
          )}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-5">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleAdd} disabled={!valid}>Add widget</Button>
      </div>
    </Modal>
  );
}


