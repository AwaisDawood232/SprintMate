import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { CheckCircle2, ListChecks, AlertTriangle, UserX, TrendingDown, Gauge } from 'lucide-react';
import { listIssuesApi } from '../api/issueApi';
import { listSprintsApi, burndownApi } from '../api/sprintApi';
import { STATUSES, PRIORITIES, STATUS_META, PRIORITY_META } from '../utils/issue';
import { tooltipStyle, tick } from '../utils/chart';
import IssueRow from '../components/issues/IssueRow';
import BurndownChart from '../components/charts/BurndownChart';
import VelocityChart from '../components/charts/VelocityChart';
import CountUp from '../components/common/CountUp';
import Skeleton from '../components/common/Skeleton';

// Card wrapper with a title and an optional icon for each chart.
const Card = ({ title, icon: Icon, children }) => (
  <section className="animate-fade-up rounded-lg border border-line bg-surface p-4 hover:shadow-lg transition-shadow">
    <h2 className="font-semibold mb-3 flex items-center gap-2">{Icon && <Icon size={18} className="text-brand" />}{title}</h2>
    {children}
  </section>
);

// One animated statistic tile at the top of the page.
const Stat = ({ icon: Icon, label, value, suffix = '', color }) => (
  <div className="animate-fade-up rounded-lg border border-line bg-surface p-4 flex items-center gap-3 hover:-translate-y-0.5 hover:shadow-lg transition">
    <span className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0 text-white" style={{ background: color }}><Icon size={20} /></span>
    <div><p className="text-xs text-muted">{label}</p><p className="text-xl font-bold"><CountUp value={value} suffix={suffix} /></p></div>
  </div>
);

// Reports tab: completion stats, sprint charts and issue charts.
export default function ProjectReports() {
  const { project } = useOutletContext();
  const version = useSelector((s) => s.issues.version);
  const [issues, setIssues] = useState(null);
  const [sprints, setSprints] = useState([]);
  const [burn, setBurn] = useState(null);

  // Loads the project's issues for the charts.
  useEffect(() => {
    listIssuesApi(project._id).then(({ data }) => setIssues(data.issues)).catch(() => setIssues([]));
  }, [project._id, version]);

  // Loads sprints and the burndown of the active (or last completed) sprint.
  useEffect(() => {
    let cancelled = false;
    listSprintsApi(project._id)
      .then(async ({ data }) => {
        if (cancelled) return;
        setSprints(data.sprints);
        const focus = data.sprints.find((s) => s.status === 'active') || [...data.sprints].reverse().find((s) => s.status === 'completed');
        if (!focus) return setBurn(null);
        const res = await burndownApi(focus._id);
        if (!cancelled) setBurn({ sprint: focus, data: res.data.burndown });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [project._id, version]);

  if (!issues) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-20" />)}</div>;

  const work = issues.filter((i) => i.type !== 'epic');
  const done = work.filter((i) => i.status === 'done');
  const open = work.filter((i) => i.status !== 'done');
  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const overdue = open.filter((i) => i.dueDate && new Date(i.dueDate) < today);
  const percent = work.length ? Math.round((done.length / work.length) * 100) : 0;
  const pointsTotal = work.reduce((s, i) => s + (i.storyPoints || 0), 0);
  const pointsDone = done.reduce((s, i) => s + (i.storyPoints || 0), 0);
  const finished = sprints.filter((s) => s.status === 'completed');
  const velocity = finished.length ? Math.round(finished.reduce((s, x) => s + x.completedPoints, 0) / finished.length) : 0;

  const statusData = STATUSES.map((s) => ({ name: STATUS_META[s].label, value: work.filter((i) => i.status === s).length, color: STATUS_META[s].bar }));
  const priorityData = PRIORITIES.map((p) => ({ name: PRIORITY_META[p].label, count: work.filter((i) => i.priority === p).length, color: PRIORITY_META[p].color }));
  const workload = [
    ...project.members.map((m) => ({ name: m.user.name.split(' ')[0], count: open.filter((i) => i.assignee?._id === m.user._id).length })),
    { name: 'Unassigned', count: open.filter((i) => !i.assignee).length },
  ];

  if (work.length === 0) {
    return <div className="rounded-lg border border-line bg-surface py-14 text-center text-sm text-muted">Create some issues to see reports here.</div>;
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Stat icon={ListChecks} label="Total issues" value={work.length} color="#388bff" />
        <Stat icon={CheckCircle2} label={`Completed (${pointsDone}/${pointsTotal} pts)`} value={percent} suffix="%" color="#22a06b" />
        <Stat icon={AlertTriangle} label="Overdue" value={overdue.length} color="#e5493a" />
        <Stat icon={UserX} label="Unassigned" value={open.filter((i) => !i.assignee).length} color="#e97f33" />
        <Stat icon={Gauge} label="Avg velocity (pts)" value={velocity} color="#904ee2" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title={burn ? `Burndown: ${burn.sprint.name}` : 'Burndown'} icon={TrendingDown}>
          <BurndownChart data={burn?.data} />
        </Card>
        <Card title="Velocity" icon={Gauge}>
          <VelocityChart sprints={finished} />
        </Card>

        <Card title="Status overview">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative h-56 w-56 shrink-0">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={statusData} dataKey="value" innerRadius={62} outerRadius={92} paddingAngle={2} stroke="none">
                    {statusData.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold"><CountUp value={work.length} /></span>
                <span className="text-xs text-muted">issues</span>
              </div>
            </div>
            <ul className="space-y-2 text-sm">
              {statusData.map((d) => (
                <li key={d.name} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: d.color }} /> {d.name}: <b>{d.value}</b></li>
              ))}
            </ul>
          </div>
        </Card>

        <Card title="Priority breakdown">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={priorityData}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="name" tick={tick} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} width={28} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--surface-2)' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>{priorityData.map((d) => <Cell key={d.name} fill={d.color} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Open issues by assignee">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={workload} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid stroke="var(--line)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={tick} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--surface-2)' }} />
                <Bar dataKey="count" fill="#388bff" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title={`Overdue issues (${overdue.length})`}>
          {overdue.length === 0 ? (
            <p className="text-sm text-muted py-10 text-center">Nothing is overdue. Great job!</p>
          ) : (
            <div className="divide-y divide-line -mx-4 max-h-56 overflow-y-auto">
              {overdue.map((i) => <IssueRow key={i._id} issue={i} />)}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
