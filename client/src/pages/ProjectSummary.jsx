import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { listIssuesApi } from '../api/issueApi';
import { STATUSES, TYPES, STATUS_META, TYPE_META } from '../utils/issue';
import { TypeIcon } from '../components/issues/IssueBadges';
import { format } from 'date-fns';
import { Users, Shield, KeyRound, CalendarDays } from 'lucide-react';
import Avatar from '../components/common/Avatar';
import ActivityFeed from '../components/activity/ActivityFeed';

// One small statistic card.
function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 flex items-center gap-3">
      <span className="h-10 w-10 rounded-lg bg-brand/15 text-brand flex items-center justify-center shrink-0"><Icon size={20} /></span>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-semibold capitalize truncate">{value}</p>
      </div>
    </div>
  );
}


// Status and type breakdown of the project's issues, drawn as simple bars.
function IssueOverview({ projectId }) {
  const [issues, setIssues] = useState(null);

  // Loads the project's issues once for the statistics.
  useEffect(() => {
    listIssuesApi(projectId).then(({ data }) => setIssues(data.issues)).catch(() => setIssues([]));
  }, [projectId]);

  if (!issues) return null;
  const total = issues.length;

  // Draws one labelled bar with a count.
  const Bar = ({ label, count, color, icon }) => (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-28 shrink-0 flex items-center gap-2 truncate">{icon}{label}</span>
      <div className="flex-1 h-2 rounded bg-surface-2 overflow-hidden">
        <div className="h-full rounded" style={{ width: total ? `${(count / total) * 100}%` : 0, background: color }} />
      </div>
      <span className="w-6 text-right text-muted">{count}</span>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section className="rounded-lg border border-line bg-surface p-4 space-y-3">
        <h2 className="font-semibold">Status overview <span className="text-sm font-normal text-muted">({total} issues)</span></h2>
        {STATUSES.map((s) => (
          <Bar key={s} label={STATUS_META[s].label} color={STATUS_META[s].bar} count={issues.filter((i) => i.status === s).length} />
        ))}
      </section>
      <section className="rounded-lg border border-line bg-surface p-4 space-y-3">
        <h2 className="font-semibold">Types of work</h2>
        {TYPES.map((t) => (
          <Bar key={t} label={TYPE_META[t].label} color={TYPE_META[t].color} icon={<TypeIcon type={t} size={14} />} count={issues.filter((i) => i.type === t).length} />
        ))}
      </section>
    </div>
  );
}



// Project summary tab: key facts, description and team list.
export default function ProjectSummary() {
  const { project } = useOutletContext();

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat icon={Users} label="Members" value={project.members.length} />
        <Stat icon={Shield} label="Your role" value={project.myRole} />
        <Stat icon={KeyRound} label="Project key" value={project.key} />
        <Stat icon={CalendarDays} label="Created" value={format(new Date(project.createdAt), 'MMM d, yyyy')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-lg border border-line bg-surface p-4">
          <h2 className="font-semibold mb-2">About</h2>
          <p className="text-sm text-muted whitespace-pre-wrap">{project.description || 'No description yet. Add one in Settings.'}</p>
        </section>

        <section className="rounded-lg border border-line bg-surface p-4">
          <h2 className="font-semibold mb-3">Team</h2>
          <ul className="space-y-3">
            {project.members.map((m) => (
              <li key={m.user._id} className="flex items-center gap-3">
                <Avatar user={m.user} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{m.user.name}</p>
                  <p className="text-xs text-muted truncate">{m.user.jobTitle || m.user.email}</p>
                </div>
                <span className="text-xs capitalize rounded bg-surface-2 px-2 py-1">{m.role}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <IssueOverview projectId={project._id} />

      <section className="rounded-lg border border-line bg-surface p-4">
        <h2 className="font-semibold mb-3">Recent activity</h2>
        <ActivityFeed projectId={project._id} />
      </section>
    </div>
  );
}

