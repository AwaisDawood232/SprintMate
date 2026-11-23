import { useState } from 'react';
import { useSelector } from 'react-redux';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { addCommentApi, deleteCommentApi } from '../../api/issueApi';
import { getError } from '../../api/authApi';
import { STATUS_META, PRIORITY_META } from '../../utils/issue';
import Avatar from '../common/Avatar';
import Button from '../common/Button';

const FIELD_LABELS = { storyPoints: 'story points', dueDate: 'due date', startDate: 'start date', parent: 'epic/parent' };

// Turns a stored history value into readable text.
const pretty = (field, value) => {
  if (!value) return 'None';
  if (field === 'status') return STATUS_META[value]?.label || value;
  if (field === 'priority') return PRIORITY_META[value]?.label || value;
  return value;
};

// Comments and change history of an issue, shown in two tabs.
export default function IssueActivity({ issue, projectRole, canComment, onChange }) {
  const me = useSelector((s) => s.auth.user);
  const [tab, setTab] = useState('comments');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  // Posts a new comment.
  const handlePost = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      const { data } = await addCommentApi(issue._id, text.trim());
      onChange(data.issue);
      setText('');
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setSending(false);
    }
  };

  // Deletes a comment after confirmation.
  const handleDelete = async (comment) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      const { data } = await deleteCommentApi(issue._id, comment._id);
      onChange(data.issue);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const comments = [...issue.comments].reverse();
  const history = [...issue.history].reverse();

  return (
    <section>
      <h2 className="font-semibold mb-3">Activity</h2>
      <div className="flex gap-1 mb-4">
        {['comments', 'history'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1 rounded-md text-sm font-medium capitalize ${tab === t ? 'bg-brand/15 text-brand' : 'text-muted hover:bg-surface-2'}`}
          >
            {t} {t === 'comments' ? `(${comments.length})` : `(${history.length})`}
          </button>
        ))}
      </div>

      {tab === 'comments' && (
        <div className="space-y-4">
          {canComment && (
            <div className="flex gap-3">
              <Avatar user={me} size={32} />
              <div className="flex-1">
                <textarea
                  rows={2}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Add a comment..."
                  className="w-full rounded-md border border-field bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
                />
                {text.trim() && <Button onClick={handlePost} loading={sending} className="mt-2 h-8">Save</Button>}
              </div>
            </div>
          )}

          {comments.length === 0 && <p className="text-sm text-muted">No comments yet.</p>}
          {comments.map((c) => (
            <div key={c._id} className="flex gap-3">
              <Avatar user={c.author} size={32} />
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-semibold">{c.author?.name}</span>
                  <span className="text-xs text-muted"> · {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
                </p>
                <p className="text-sm whitespace-pre-wrap break-words mt-0.5">{c.body}</p>
              </div>
              {canComment && (c.author?._id === me._id || projectRole === 'admin') && (
                <button onClick={() => handleDelete(c)} className="self-start p-1 rounded text-muted hover:text-red-500" aria-label="Delete comment"><Trash2 size={15} /></button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <ul className="space-y-3">
          {history.length === 0 && <li className="text-sm text-muted">No changes yet.</li>}
          {history.map((h, i) => (
            <li key={i} className="flex gap-3">
              <Avatar user={h.user} size={28} />
              <div className="text-sm min-w-0">
                <p>
                  <span className="font-semibold">{h.user?.name}</span> {h.field === 'description' ? 'updated the description' : `changed ${FIELD_LABELS[h.field] || h.field}`}
                  <span className="text-xs text-muted"> · {formatDistanceToNow(new Date(h.at), { addSuffix: true })}</span>
                </p>
                {h.field !== 'description' && (
                  <p className="text-xs text-muted break-words">{pretty(h.field, h.from)} → <span className="text-fg">{pretty(h.field, h.to)}</span></p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}



