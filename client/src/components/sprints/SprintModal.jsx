import { useState } from 'react';
import { addDays, format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import { startSprintApi, updateSprintApi } from '../../api/sprintApi';
import { getError } from '../../api/authApi';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';

// Popup to start a sprint (mode "start") or edit its details (mode "edit").
export default function SprintModal({ sprint, mode, issueCount = 0, onClose, onSaved }) {
  const isStart = mode === 'start';
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: sprint.name,
    goal: sprint.goal || '',
    startDate: sprint.startDate?.slice(0, 10) || format(new Date(), 'yyyy-MM-dd'),
    endDate: sprint.endDate?.slice(0, 10) || format(addDays(new Date(), 14), 'yyyy-MM-dd'),
  });

  // Updates one form field.
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // Sets the end date to a number of weeks after the start date.
  const setWeeks = (weeks) => set('endDate', format(addDays(parseISO(form.startDate), weeks * 7), 'yyyy-MM-dd'));

  // Saves the sprint (starting it when in start mode).
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await (isStart ? startSprintApi : updateSprintApi)(sprint._id, form);
      onSaved(isStart ? `${form.name} started. Good luck!` : 'Sprint updated');
      onClose();
    } catch (err) {
      toast.error(getError(err));
      setLoading(false);
    }
  };

  return (
    <Modal title={isStart ? 'Start sprint' : 'Edit sprint'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {isStart && <p className="text-sm text-muted">This sprint has <b className="text-fg">{issueCount}</b> issue{issueCount === 1 ? '' : 's'}. Choose how long it runs.</p>}
        <Input label="Sprint name" required maxLength={80} value={form.name} onChange={(e) => set('name', e.target.value)} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Start date" type="date" required value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
          <Input label="End date" type="date" required min={form.startDate} value={form.endDate} onChange={(e) => set('endDate', e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((w) => (
            <button type="button" key={w} onClick={() => setWeeks(w)} className="rounded-full border border-line px-3 py-1 text-xs hover:border-brand hover:text-brand transition">{w} week{w > 1 ? 's' : ''}</button>
          ))}
        </div>
        <label className="block">
          <span className="block text-xs font-semibold text-muted mb-1">Sprint goal</span>
          <textarea
            rows={2}
            maxLength={300}
            value={form.goal}
            onChange={(e) => set('goal', e.target.value)}
            placeholder="What should the team achieve?"
            className="w-full rounded-md border border-field bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>{isStart ? 'Start sprint' : 'Save'}</Button>
        </div>
      </form>
    </Modal>
  );
}

