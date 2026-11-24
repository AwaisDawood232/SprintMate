import { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Star } from 'lucide-react';
import { getProjectApi } from '../api/projectApi';
import { getError } from '../api/authApi';
import { toggleStar } from '../features/projectSlice';
import ProjectIcon from '../components/projects/ProjectIcon';
import { LayoutDashboard, ListTodo, Layers, FolderKanban, BarChart3, Settings } from 'lucide-react';


const tabs = [
  { to: '', label: 'Summary', end: true, icon: LayoutDashboard },
  { to: 'issues', label: 'Issues', icon: ListTodo },
  { to: 'backlog', label: 'Backlog', icon: Layers },
  { to: 'board', label: 'Board', icon: FolderKanban },
  { to: 'reports', label: 'Reports', icon: BarChart3 },
  { to: 'settings', label: 'Settings', icon: Settings },
];

// Wrapper for every project page: loads the project and shows the header with tabs.
export default function ProjectLayout() {
  const { projectId } = useParams();
  const dispatch = useDispatch();
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Loads the project whenever the id in the URL changes.
  useEffect(() => {
    let cancelled = false;
    // setLoading(true);
    getProjectApi(projectId)
      .then(({ data }) => { if (!cancelled) { setProject(data.project); setError(''); } })
      .catch((err) => { if (!cancelled) setError(getError(err)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [projectId]);

  // Stars or un-stars the project and updates the header icon.
  const handleStar = async () => {
    const result = await dispatch(toggleStar(project._id)).unwrap();
    setProject((p) => ({ ...p, isStarred: result.isStarred }));
  };

  if (loading) return <p className="text-muted text-sm">Loading project...</p>;
  if (error) {
    return (
      <div className="rounded-lg border border-line bg-surface py-14 text-center">
        <p className="font-semibold">{error}</p>
        <Link to="/projects" className="text-brand text-sm hover:underline">Back to projects</Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted"><Link to="/projects" className="hover:underline">Projects</Link> /</p>
        <div className="flex items-center gap-3 mt-2">
          <ProjectIcon project={project} size={40} />
          <h1 className="text-xl sm:text-2xl font-bold truncate">{project.name}</h1>
          <span className="hidden sm:inline text-xs rounded bg-surface-2 px-2 py-1 text-muted">{project.key}</span>
          <button onClick={handleStar} aria-label="Star project" className="p-1 rounded hover:bg-surface-2">
            <Star size={20} className={project.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-muted'} />
          </button>
        </div>
      </div>

      <nav className="flex gap-1 border-b border-line overflow-x-auto">
        {tabs.map((t) => (
                    <NavLink
            key={t.label}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `flex items-center gap-1.5 whitespace-nowrap px-3 py-2 text-sm font-medium border-b-2 -mb-px transition ${isActive ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-fg'}`
            }
          >
            <t.icon size={16} /> {t.label}
          </NavLink>
        ))}
      </nav>

      <Outlet context={{ project, setProject }} />
    </div>
  );
}

