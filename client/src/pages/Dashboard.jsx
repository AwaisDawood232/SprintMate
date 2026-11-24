import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { Briefcase, FolderKanban, Layers, BarChart3, Plus, Lightbulb, Sparkles, ListTodo, CheckCircle2, AlertTriangle } from 'lucide-react';
import { myIssuesApi } from '../api/issueApi';
import ProjectIcon from '../components/projects/ProjectIcon';
import MyWork from '../components/issues/MyWork';
import CountUp from '../components/common/CountUp';
import ProgressRing from '../components/common/ProgressRing';
import Reveal from '../components/common/Reveal';
import Skeleton from '../components/common/Skeleton';

const tiles = [
  { to: '/projects', label: 'Projects', desc: 'Manage your team projects', icon: Briefcase, color: 'from-blue-500 to-blue-700' },
  { to: '/board', label: 'Boards', desc: 'Drag issues across columns', icon: FolderKanban, color: 'from-violet-500 to-violet-700' },
  { to: '/backlog', label: 'Backlog', desc: 'Plan sprints and estimates', icon: Layers, color: 'from-emerald-500 to-emerald-700' },
  { to: '/reports', label: 'Reports', desc: 'Burndown and velocity', icon: BarChart3, color: 'from-orange-400 to-orange-600' },
];

// Returns a greeting based on the current hour.
const getGreeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

// Gradient welcome banner with floating shapes, the date and a tip of the day.
function WelcomeBanner({ name }) {
  return (
    <div className="animate-fade-up relative overflow-hidden rounded-xl bg-linear-to-r from-blue-700 via-indigo-600 to-violet-600 bg-size-[200%_200%] animate-gradient p-5 sm:p-7 text-white min-h-36">
      <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 animate-float" />
      <div className="absolute right-28 -bottom-20 h-48 w-48 rounded-full bg-white/10 animate-float [animation-delay:2s]" />
      <Sparkles className="absolute right-8 top-6 text-white/40 animate-pulse" size={28} />
      <p className="relative text-sm text-white/80">{format(new Date(), 'EEEE, MMMM d')}</p>
      <h1 className="relative text-xl sm:text-3xl font-bold mt-1">{getGreeting()}, {name} 👋</h1>
      <p className="relative hidden sm:flex items-center gap-2 mt-6 w-fit rounded-full bg-black/25 px-3 py-1 text-xs">
        <Lightbulb size={14} /> Tip of the day: keep sprints short and goals clear
      </p>
    </div>
  );
}

// Live statistics about the user's assigned issues, with an animated progress ring.
function StatTiles() {
  const version = useSelector((s) => s.issues.version);
  const projectCount = useSelector((s) => s.projects.items.length);
  const [issues, setIssues] = useState(null);

  // Loads the issues assigned to the user.
  useEffect(() => {
    myIssuesApi('assigned').then(({ data }) => setIssues(data.issues)).catch(() => setIssues([]));
  }, [version]);

  if (!issues) return <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">{[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-24" />)}</div>;

  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const done = issues.filter((i) => i.status === 'done').length;
  const open = issues.length - done;
  const overdue = issues.filter((i) => i.status !== 'done' && i.dueDate && new Date(i.dueDate) < today).length;
  const percent = issues.length ? Math.round((done / issues.length) * 100) : 0;
  const stats = [
    { label: 'Open for you', value: open, icon: ListTodo, color: '#388bff' },
    { label: 'Completed', value: done, icon: CheckCircle2, color: '#22a06b' },
    { label: 'Overdue', value: overdue, icon: AlertTriangle, color: '#e5493a' },
    { label: 'Projects', value: projectCount, icon: Briefcase, color: '#904ee2' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
      <div className="animate-fade-up col-span-2 lg:col-span-1 rounded-lg border border-line bg-surface p-4 flex items-center gap-3">
        <ProgressRing percent={percent} size={72} stroke={8}>{percent}%</ProgressRing>
        <div><p className="text-sm font-semibold">Your progress</p><p className="text-xs text-muted">{done} of {issues.length} done</p></div>
      </div>
      {stats.map(({ label, value, icon: Icon, color }, i) => (
        <div key={label} style={{ animationDelay: `${(i + 1) * 70}ms` }} className="animate-fade-up rounded-lg border border-line bg-surface p-4 hover:-translate-y-0.5 hover:shadow-lg transition">
          <span className="h-9 w-9 rounded-lg flex items-center justify-center text-white" style={{ background: color }}><Icon size={18} /></span>
          <p className="text-2xl font-bold mt-2"><CountUp value={value} /></p>
          <p className="text-xs text-muted">{label}</p>
        </div>
      ))}
    </div>
  );
}

// Grid of shortcut cards to the main areas of SprintMate.
function WorkspaceTiles() {
  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">Your workspace</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {tiles.map(({ to, label, desc, icon: Icon, color }, i) => (
          <Reveal key={to} delay={i * 80}>
            <Link to={to} className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-4 hover:bg-surface-2 hover:-translate-y-0.5 hover:shadow-lg transition">
              <span className={`h-11 w-11 shrink-0 rounded-xl bg-linear-to-br ${color} text-white flex items-center justify-center group-hover:scale-110 transition-transform`}><Icon size={20} /></span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-muted truncate">{desc}</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// Shows the user's projects as quick links, or a prompt to create the first one.
function FrequentlyVisited() {
  const projects = useSelector((s) => s.projects.items).slice(0, 3);

  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">Frequently visited</h2>
      {projects.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {projects.map((p) => (
            <Link key={p._id} to={`/projects/${p._id}`} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 hover:bg-surface-2 hover:-translate-y-0.5 hover:shadow-lg transition">
              <ProjectIcon project={p} size={40} />
              <span className="min-w-0">
                <span className="block text-sm font-semibold truncate">{p.name}</span>
                <span className="block text-xs text-muted">{p.key} · {p.members.length} member{p.members.length > 1 ? 's' : ''}</span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-line bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">No projects yet</p>
            <p className="text-xs text-muted">Create your first project to start planning sprints.</p>
          </div>
          <Link to="/projects" className="h-9 px-3 rounded-md border border-field text-sm font-semibold flex items-center justify-center gap-1 hover:bg-surface-2"><Plus size={16} /> Create project</Link>
        </div>
      )}
    </section>
  );
}

// Home page ("For you"): banner, live stats, shortcuts, frequently visited and your work.
export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);

  return (
    <div className="space-y-8">
      <WelcomeBanner name={user?.name} />
      <StatTiles />
      <WorkspaceTiles />
      <FrequentlyVisited />
      <MyWork />
    </div>
  );
}

