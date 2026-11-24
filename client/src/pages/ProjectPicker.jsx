import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProjectIcon from '../components/projects/ProjectIcon';

// Lets the user choose a project before opening its board or reports (used by the sidebar links).
export default function ProjectPicker({ title, suffix }) {
  const { items, loaded } = useSelector((s) => s.projects);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-muted">Choose a project to open its {title.toLowerCase()}.</p>
      {!loaded ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface py-12 text-center text-sm text-muted">
          You have no projects yet. <Link to="/projects" className="text-brand hover:underline">Create one</Link>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {items.map((p) => (
            <Link key={p._id} to={`/projects/${p._id}/${suffix}`} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 hover:bg-surface-2 transition">
              <ProjectIcon project={p} size={40} />
              <span className="min-w-0">
                <span className="block font-semibold truncate">{p.name}</span>
                <span className="block text-xs text-muted">{p.key} · {p.members.length} member{p.members.length > 1 ? 's' : ''}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}


