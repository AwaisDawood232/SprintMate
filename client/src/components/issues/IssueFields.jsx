import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { STATUSES, PRIORITIES, STATUS_META, PRIORITY_META } from '../../utils/issue';
import Avatar from '../common/Avatar';

const inputStyle =
  'w-full h-8 rounded-md border border-transparent hover:border-field bg-transparent px-1 text-sm text-fg outline-none focus:border-brand disabled:opacity-100 disabled:hover:border-transparent';

// One label and value row of the details panel.
function Row({ label, children }) {
  return (
    <div className="grid grid-cols-[100px_1fr] items-center gap-2 py-1.5">
      <span className="text-xs text-muted">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

// Right-hand details panel of the issue page; every field saves as soon as it changes.
export default function IssueFields({ issue, project, canEdit, onChange }) {
  const me = useSelector((s) => s.auth.user);
  const members = project.members.map((m) => m.user);

  // Saves a text or number field on blur, only when the value really changed.
  const commit = (field, raw, current, parse) => {
    if (String(raw) !== String(current ?? '')) onChange({ [field]: parse(raw) });
  };

  return (
    <aside className="rounded-lg border border-line bg-surface p-4 h-fit">
      <h2 className="font-semibold mb-2">Details</h2>

      <Row label="Status">
        <select disabled={!canEdit} value={issue.status} onChange={(e) => onChange({ status: e.target.value })} className={inputStyle}>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
        </select>
      </Row>

      <Row label="Assignee">
        <select disabled={!canEdit} value={issue.assignee?._id || ''} onChange={(e) => onChange({ assignee: e.target.value || null })} className={inputStyle}>
          <option value="">Unassigned</option>
          {members.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
        </select>
        {canEdit && issue.assignee?._id !== me._id && (
          <button onClick={() => onChange({ assignee: me._id })} className="ml-1 text-xs text-brand hover:underline">Assign to me</button>
        )}
      </Row>

      <Row label="Reporter">
        <span className="flex items-center gap-2 px-1 text-sm"><Avatar user={issue.reporter} size={22} /> {issue.reporter?.name}</span>
      </Row>

      <Row label="Priority">
        <select disabled={!canEdit} value={issue.priority} onChange={(e) => onChange({ priority: e.target.value })} className={inputStyle}>
          {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
        </select>
      </Row>

      <Row label="Labels">
        <input
          key={issue.labels.join()}
          disabled={!canEdit}
          defaultValue={issue.labels.join(', ')}
          placeholder="Add labels"
          onBlur={(e) => commit('labels', e.target.value, issue.labels.join(', '), (v) => v.split(','))}
          className={inputStyle}
        />
      </Row>

      <Row label="Story points">
        <input
          key={issue.storyPoints}
          type="number"
          min="0"
          disabled={!canEdit}
          defaultValue={issue.storyPoints ?? ''}
          placeholder="Add points"
          onBlur={(e) => commit('storyPoints', e.target.value, issue.storyPoints, (v) => (v === '' ? null : Number(v)))}
          className={inputStyle}
        />
      </Row>

      <Row label="Start date">
        <input type="date" disabled={!canEdit} value={issue.startDate?.slice(0, 10) || ''} onChange={(e) => onChange({ startDate: e.target.value || null })} className={inputStyle} />
      </Row>

      <Row label="Due date">
        <input type="date" disabled={!canEdit} value={issue.dueDate?.slice(0, 10) || ''} onChange={(e) => onChange({ dueDate: e.target.value || null })} className={inputStyle} />
      </Row>

      {issue.parent && (
        <Row label={issue.type === 'subtask' ? 'Parent' : 'Epic'}>
          <Link to={`/issues/${issue.parent._id}`} className="px-1 text-sm text-brand hover:underline">{issue.parent.key} {issue.parent.title}</Link>
        </Row>
      )}

      <div className="border-t border-line mt-3 pt-3 text-xs text-muted space-y-1">
        <p>Created {format(new Date(issue.createdAt), 'MMM d, yyyy h:mm a')}</p>
        <p>Updated {format(new Date(issue.updatedAt), 'MMM d, yyyy h:mm a')}</p>
      </div>
    </aside>
  );
}

