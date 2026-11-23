import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProjectIcon from '../projects/ProjectIcon';
import { User, ListTodo, Briefcase, FolderKanban, List, SlidersHorizontal, LayoutDashboard, BarChart3, Users } from 'lucide-react';


const links = [
  { to: '/', label: 'For you', icon: User },
  { to: '/issues', label: 'Your work', icon: ListTodo },
  { to: '/projects', label: 'Projects', icon: Briefcase },
  { to: '/board', label: 'Boards', icon: FolderKanban },
  { to: '/backlog', label: 'Backlog', icon: List },
  { to: '/filters', label: 'Filters', icon: SlidersHorizontal },
  { to: '/dashboards', label: 'Dashboards', icon: LayoutDashboard },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/teams', label: 'Teams', icon: Users },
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
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-fg hover:bg-surface-2"
    >
      <ProjectIcon project={p} size={20} /> <span className="truncate">{p.name}</span>
    </NavLink>
  ));
}


const EMPTY_ARRAY = [];
// Left navigation: fixed on laptops, slide-in drawer on mobile.
export default function Sidebar({ open, onClose }) {
  const projects = useSelector((state) => state.projects?.projects ?? EMPTY_ARRAY);

  
  return (
    <>
      {open && <div className="fixed inset-x-0 top-14 bottom-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed top-14 bottom-0 left-0 z-40 lg:z-20 w-64 bg-surface border-r border-line overflow-y-auto
        transform transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <nav className="p-3 space-y-0.5">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition ${
                  isActive ? 'bg-brand/15 text-brand dark:text-blue-400' : 'text-fg hover:bg-surface-2'
                }`
              }
            >
              <Icon size={18} /> {label}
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

