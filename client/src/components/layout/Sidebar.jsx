import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { User, ListTodo, Briefcase, FolderKanban, Layers, SlidersHorizontal, LayoutDashboard, BarChart3, Users } from 'lucide-react';
import ProjectIcon from '../projects/ProjectIcon';

const links = [
  { to: '/', label: 'For you', icon: User, tint: 'text-blue-500 bg-blue-500/15' },
  { to: '/issues', label: 'Your work', icon: ListTodo, tint: 'text-sky-500 bg-sky-500/15' },
  { to: '/projects', label: 'Projects', icon: Briefcase, tint: 'text-indigo-500 bg-indigo-500/15' },
  { to: '/board', label: 'Boards', icon: FolderKanban, tint: 'text-violet-500 bg-violet-500/15' },
  { to: '/backlog', label: 'Backlog', icon: Layers, tint: 'text-emerald-500 bg-emerald-500/15' },
  { to: '/reports', label: 'Reports', icon: BarChart3, tint: 'text-orange-500 bg-orange-500/15' },
  { to: '/filters', label: 'Filters', icon: SlidersHorizontal, tint: 'text-pink-500 bg-pink-500/15' },
  { to: '/dashboards', label: 'Dashboards', icon: LayoutDashboard, tint: 'text-teal-500 bg-teal-500/15' },
  { to: '/teams', label: 'Teams', icon: Users, tint: 'text-amber-500 bg-amber-500/15' },
];

// Small grey heading used between sidebar groups.
const SectionTitle = ({ children }) => (
  <p className="px-3 pt-5 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">{children}</p>
);

// Sidebar list of projects (used for the Recent and Starred sections).
function ProjectLinks({ projects, emptyText, onNavigate }) {
  if (!projects.length) return <p className="px-3 text-xs text-muted">{emptyText}</p>;
  return projects.map((p) => (
    <NavLink
      key={p._id}
      to={`/projects/${p._id}`}
      onClick={onNavigate}
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-fg hover:bg-surface-2 hover:translate-x-0.5 transition"
    >
      <ProjectIcon project={p} size={20} /> <span className="truncate">{p.name}</span>
    </NavLink>
  ));
}

// Left navigation: fixed on laptops, slide-in drawer on mobile.
export default function Sidebar({ open, onClose }) {
  const projects = useSelector((s) => s.projects.items);

  return (
    <>
      {open && <div className="fixed inset-x-0 top-14 bottom-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed top-14 bottom-0 left-0 z-40 lg:z-20 w-64 bg-surface border-r border-line overflow-y-auto
        transform transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <nav className="p-3 space-y-0.5">
          {links.map(({ to, label, icon: Icon, tint }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-2 py-1.5 rounded-md text-sm transition ${
                  isActive ? 'bg-brand/15 font-semibold text-brand dark:text-blue-400' : 'font-medium text-fg hover:bg-surface-2 hover:translate-x-0.5'
                }`
              }
            >
              <span className={`h-7 w-7 rounded-md flex items-center justify-center ${tint} group-hover:scale-110 transition-transform`}><Icon size={16} /></span>
              {label}
            </NavLink>
          ))}

          <SectionTitle>Recent</SectionTitle>
          <ProjectLinks projects={projects.slice(0, 5)} emptyText="Projects you create will show here." onNavigate={onClose} />
          <SectionTitle>Starred</SectionTitle>
          <ProjectLinks projects={projects.filter((p) => p.isStarred)} emptyText="Star a project to pin it here." onNavigate={onClose} />
        </nav>
      </aside>
    </>
  );
}