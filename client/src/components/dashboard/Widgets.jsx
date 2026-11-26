import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { differenceInCalendarDays } from 'date-fns';
import { myIssuesApi, listIssuesApi } from '../../api/issueApi';
import { listSprintsApi, burndownApi } from '../../api/sprintApi';
import { runFilterApi, listFiltersApi } from '../../api/searchApi';
import { STATUSES, STATUS_META } from '../../utils/issue';
import { toLocalDate } from '../../utils/sprint';
import { tooltipStyle } from '../../utils/chart';
import useLoader from '../../hooks/useLoader';
import Loadable from '../common/Loadable';
import ProgressRing from '../common/ProgressRing';
import IssueRow from '../issues/IssueRow';
import BurndownChart from '../charts/BurndownChart';
import ActivityFeed from '../activity/ActivityFeed';

// Loads the user's open assigned issues (defined outside the component so it stays stable).
const loadAssigned = async () => (await myIssuesApi('assigned')).data.issues.filter((i) => i.status !== 'done');

// Small centered message used by empty widgets.
const Empty = ({ text }) => <p className="py-8 text-center text-sm text-muted">{text}</p>;

// Widget: the user's open issues across all projects.
function AssignedWidget() {
  const state = useLoader(loadAssigned);
  return (
    <Loadable state={state}>
      {(issues) =>
        issues.length === 0 ? (
          <Empty text="Nothing is assigned to you. Enjoy the calm!" />
        ) : (
          <div className="divide-y divide-line -mx-4 max-h-80 overflow-y-auto">
            {issues.map((i) => <IssueRow key={i._id} issue={i} showProject />)}
          </div>
        )
      }
    </Loadable>
  );
}

// Widget: donut chart of a project's issue statuses.
function StatusWidget({ projectId }) {
  const load = useCallback(async () => (await listIssuesApi(projectId)).data.issues.filter((i) => i.type !== 'epic'), [projectId]);
  const state = useLoader(load);

  return (
    <Loadable state={state}>
      {(issues) => {
        if (!issues.length) return <Empty text="No issues in this project yet." />;
        const data = STATUSES.map((s) => ({ name: STATUS_META[s].label, value: issues.filter((i) => i.status === s).length, color: STATUS_META[s].bar }));
        return (
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={data} dataKey="value" innerRadius={50} outerRadius={76} paddingAngle={2} stroke="none">
                    {data.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold">{issues.length}</span>
                <span className="text-[11px] text-muted">issues</span>
              </div>
            </div>
            <ul className="space-y-2 text-sm">
              {data.map((d) => (
                <li key={d.name} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: d.color }} /> {d.name}: <b>{d.value}</b></li>
              ))}
            </ul>
          </div>
        );
      }}
    </Loadable>
  );
}

// Widget: progress ring and facts about a project's active sprint.
function SprintWidget({ projectId }) {
  const load = useCallback(async () => {
    const { data } = await listSprintsApi(projectId);
    const sprint = data.sprints.find((s) => s.status === 'active');
    if (!sprint) return { sprint: null, issues: [] };
    const all = (await listIssuesApi(projectId)).data.issues;
    return { sprint, issues: all.filter((i) => i.sprint === sprint._id && i.type !== 'epic') };
  }, [projectId]);
  const state = useLoader(load);

  return (
    <Loadable state={state}>
      {({ sprint, issues }) => {
        if (!sprint) return <Empty text="No active sprint. Start one from the Backlog." />;
        const done = issues.filter((i) => i.status === 'done');
        const percent = issues.length ? Math.round((done.length / issues.length) * 100) : 0;
        const points = (list) => list.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
        const left = sprint.endDate ? differenceInCalendarDays(toLocalDate(sprint.endDate), new Date()) : null;
        return (
          <div className="flex items-center gap-4">
            <ProgressRing percent={percent} size={92} stroke={10}>{percent}%</ProgressRing>
            <div className="min-w-0 space-y-0.5 text-sm">
              <p className="font-semibold truncate">{sprint.name}</p>
              {sprint.goal && <p className="text-xs text-muted line-clamp-2">{sprint.goal}</p>}
              <p className="text-xs text-muted">{done.length}/{issues.length} issues · {points(done)}/{points(issues)} points</p>
              {left !== null && <p className={`text-xs font-medium ${left < 0 ? 'text-red-500' : 'text-brand'}`}>{left >= 0 ? `${left} day${left === 1 ? '' : 's'} left` : `${-left} day${left === -1 ? '' : 's'} overdue`}</p>}
            </div>
          </div>
        );
      }}
    </Loadable>
  );
}

// Widget: burndown chart of the active (or last completed) sprint of a project.
function BurndownWidget({ projectId }) {
  const load = useCallback(async () => {
    const { data } = await listSprintsApi(projectId);
    const sprint = data.sprints.find((s) => s.status === 'active') || [...data.sprints].reverse().find((s) => s.status === 'completed');
    if (!sprint) return { sprint: null, points: [] };
    return { sprint, points: (await burndownApi(sprint._id)).data.burndown };
  }, [projectId]);
  const state = useLoader(load);

  return (
    <Loadable state={state}>
      {({ sprint, points }) =>
        sprint ? (
          <>
            <p className="text-xs text-muted mb-2">{sprint.name}</p>
            <BurndownChart data={points} />
          </>
        ) : (
          <Empty text="Start a sprint to see its burndown." />
        )
      }
    </Loadable>
  );
}

// Widget: the results of one saved filter.
function FilterWidget({ filterId }) {
  const load = useCallback(async () => {
    const { data } = await listFiltersApi();
    const filter = data.filters.find((f) => f._id === filterId);
    if (!filter) return { filter: null };
    return { filter, result: (await runFilterApi(filter.query)).data };
  }, [filterId]);
  const state = useLoader(load);

  return (
    <Loadable state={state}>
      {({ filter, result }) => {
        if (!filter) return <Empty text="This saved filter was deleted." />;
        return (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2 text-xs">
              <span className="font-semibold truncate">{filter.name} <span className="font-normal text-muted">({result.total})</span></span>
              <Link to={`/filters?q=${encodeURIComponent(filter.query)}`} className="shrink-0 text-brand hover:underline">Open in Filters</Link>
            </div>
            {result.issues.length === 0 ? (
              <Empty text="No issues match this filter." />
            ) : (
              <div className="divide-y divide-line -mx-4 max-h-72 overflow-y-auto">
                {result.issues.slice(0, 10).map((i) => <IssueRow key={i._id} issue={i} showProject />)}
              </div>
            )}
          </div>
        );
      }}
    </Loadable>
  );
}

// Picks the right widget body for a widget's type.
export default function WidgetBody({ widget }) {
  const { type, config } = widget;
  if (type === 'assigned') return <AssignedWidget />;
  if (type === 'status') return <StatusWidget projectId={config?.projectId} />;
  if (type === 'sprint') return <SprintWidget projectId={config?.projectId} />;
  if (type === 'burndown') return <BurndownWidget projectId={config?.projectId} />;
  if (type === 'filter') return <FilterWidget filterId={config?.filterId} />;
  if (type === 'activity') return <ActivityFeed projectId={config?.projectId} limit={8} />;
  return <Empty text="Unknown widget" />;
}

