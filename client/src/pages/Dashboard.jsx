
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { Briefcase, FolderKanban, List, BarChart3, Plus, Lightbulb } from 'lucide-react';
import ProjectIcon from '../components/projects/ProjectIcon';
import MyWork from '../components/issues/MyWork';

const tiles = [
  { to: '/projects', label: 'Projects', desc: 'Manage your team projects', icon: Briefcase, color: 'bg-blue-600' },
  { to: '/board', label: 'Boards', desc: 'Drag issues across columns', icon: FolderKanban, color: 'bg-violet-600' },
  { to: '/backlog', label: 'Backlog', desc: 'Plan sprints and estimates', icon: List, color: 'bg-emerald-600' },
  { to: '/reports', label: 'Reports', desc: 'Burndown and velocity', icon: BarChart3, color: 'bg-orange-500' },
];

// Returns a greeting based on the current hour.
const getGreeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

// Gradient welcome banner with the date and a tip of the day.
function WelcomeBanner({ name }) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-linear-to-r from-blue-700 via-indigo-600 to-violet-600 p-5 sm:p-7 text-white min-h-36">
      <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
      <div className="absolute right-24 -bottom-20 h-48 w-48 rounded-full bg-white/10" />

      <p className="relative text-sm text-white/80">
        {format(new Date(), 'EEEE, MMMM d')}
      </p>

      <h1 className="relative text-xl sm:text-3xl font-bold mt-1">
        {getGreeting()}, {name}
      </h1>

      <p className="relative hidden sm:flex items-center gap-2 mt-6 w-fit rounded-full bg-black/25 px-3 py-1 text-xs">
        <Lightbulb size={14} /> Tip of the day: keep sprints short and goals clear
      </p>
    </div>
  );
}

// Grid of shortcut cards to the main areas of SprintMate.
function WorkspaceTiles() {
  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Your workspace</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {tiles.map(({ to, label, desc, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 hover:bg-surface-2 transition"
          >
            <span className={`h-10 w-10 shrink-0 rounded-lg ${color} text-white flex items-center justify-center`}>
              <Icon size={20} />
            </span>

            <span className="min-w-0">
              <span className="block text-sm font-semibold">{label}</span>
              <span className="block text-xs text-muted truncate">{desc}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Card that will list the projects the user visits most often.
// Shows the user's projects as quick links, or a prompt to create the first one.
function FrequentlyVisited() {
  const projects = useSelector((s) => s.projects.items).slice(0, 3);

  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">Frequently visited</h2>

      {projects.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {projects.map((p) => (
            <Link
              key={p._id}
              to={`/projects/${p._id}`}
              className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 hover:bg-surface-2 transition"
            >
              <ProjectIcon project={p} size={40} />

              <span className="min-w-0">
                <span className="block text-sm font-semibold truncate">{p.name}</span>
                <span className="block text-xs text-muted">
                  {p.key} · {p.members.length} member{p.members.length > 1 ? 's' : ''}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-line bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">No projects yet</p>
            <p className="text-xs text-muted">
              Create your first project to start planning sprints.
            </p>
          </div>

          <Link
            to="/projects"
            className="h-9 px-3 rounded-md border border-field text-sm font-semibold flex items-center justify-center gap-1 hover:bg-surface-2"
          >
            <Plus size={16} /> Create project
          </Link>
        </div>
      )}
    </section>
  );
}

// Home page ("For you"): banner, shortcuts, frequently visited and your work.
export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);

  return (
    <div className="space-y-8">
      <WelcomeBanner name={user?.name} />
      <WorkspaceTiles />
      <FrequentlyVisited />
      <MyWork />
    </div>
  );
}
