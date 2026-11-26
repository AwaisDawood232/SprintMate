import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { activityApi } from '../../api/teamApi';
import { FIELD_LABELS, prettyValue } from '../../utils/issue';
import useLoader from '../../hooks/useLoader';
import Loadable from '../common/Loadable';
import Avatar from '../common/Avatar';

// Describes what happened in a few words (the issue key follows this text).
const verb = (e) => {
  if (e.kind === 'created') return 'created';
  if (e.kind === 'commented') return 'commented on';
  if (e.field === 'description') return 'updated the description of';
  return `changed ${FIELD_LABELS[e.field] || e.field} of`;
};

// Shows the extra line under an event: the comment text or the old and new value.
const detail = (e) => {
  if (e.kind === 'commented') return `"${e.text}"`;
  if (e.kind === 'changed' && e.field !== 'description') return `${prettyValue(e.field, e.from)} → ${prettyValue(e.field, e.to)}`;
  return '';
};

// Live timeline of what happened in a project (created, changed and commented).
export default function ActivityFeed({ projectId, limit = 15 }) {
  const load = useCallback(async () => (await activityApi(projectId)).data.events, [projectId]);
  const state = useLoader(load);

  return (
    <Loadable state={state}>
      {(events) =>
        events.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No activity yet. Create or move an issue to get started.</p>
        ) : (
          <ul className="space-y-4 max-h-96 overflow-y-auto pr-1">
            {events.slice(0, limit).map((e, i) => (
              <li key={`${e.issue._id}-${e.at}-${i}`} className="flex gap-3 animate-fade-up">
                <Avatar user={e.user} size={28} />
                <div className="min-w-0 text-sm">
                  <p className="break-words">
                    <b>{e.user?.name || 'Someone'}</b> {verb(e)}{' '}
                    <Link to={`/issues/${e.issue._id}`} className="text-brand hover:underline">{e.issue.key}</Link>{' '}
                    <span className="text-muted">{e.issue.title}</span>
                  </p>
                  {detail(e) && <p className="text-xs text-muted break-words">{detail(e)}</p>}
                  <p className="text-[11px] text-muted">{formatDistanceToNow(new Date(e.at), { addSuffix: true })}</p>
                </div>
              </li>
            ))}
          </ul>
        )
      }
    </Loadable>
  );
}


