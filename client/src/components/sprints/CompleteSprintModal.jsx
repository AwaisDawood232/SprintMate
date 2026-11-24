import { useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Clock } from 'lucide-react';
import { completeSprintApi } from '../../api/sprintApi';
import { getError } from '../../api/authApi';
import Modal from '../common/Modal';
import Select from '../common/Select';
import Button from '../common/Button';

// Popup that summarises a sprint and asks where its unfinished issues should go.
export default function CompleteSprintModal({ sprint, issues, planned, onClose, onSaved }) {
  const [moveTo, setMoveTo] = useState('backlog');
  const [loading, setLoading] = useState(false);
  const done = issues.filter((i) => i.status === 'done').length;
  const open = issues.length - done;

  // Completes the sprint and reports back to the page.
  const handleSubmit = async () => {
    setLoading(true);
    try {
      await completeSprintApi(sprint._id, moveTo);
      onSaved();
      onClose();
    } catch (err) {
      toast.error(getError(err));
      setLoading(false);
    }
  };

  return (
    <Modal title={`Complete ${sprint.name}`} onClose={onClose}>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="rounded-lg bg-green-500/10 p-4 text-center">
          <CheckCircle2 className="mx-auto text-green-500" size={22} />
          <p className="text-2xl font-bold mt-1">{done}</p>
          <p className="text-xs text-muted">Completed issues</p>
        </div>
        <div className="rounded-lg bg-orange-500/10 p-4 text-center">
          <Clock className="mx-auto text-orange-500" size={22} />
          <p className="text-2xl font-bold mt-1">{open}</p>
          <p className="text-xs text-muted">Open issues</p>
        </div>
      </div>

      {open > 0 && (
        <Select label="Move open issues to" value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
          <option value="backlog">Backlog</option>
          {planned.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </Select>
      )}

      <div className="flex justify-end gap-2 pt-5">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button loading={loading} onClick={handleSubmit}>Complete sprint</Button>
      </div>
    </Modal>
  );
}


