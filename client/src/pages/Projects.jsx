import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Search, Star, Users, Briefcase } from 'lucide-react';
import { toggleStar } from '../features/projectSlice';
import ProjectIcon from '../components/projects/ProjectIcon';
import CreateProjectModal from '../components/projects/CreateProjectModal';
import Avatar from '../components/common/Avatar';
import Skeleton from '../components/common/Skeleton';

// Projects page: search, star and open projects, or create a new one.
export default function Projects() {
  const dispatch = useDispatch();
  const { items, loading, loaded } = useSelector((s) => s.projects);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const filtered = items.filter((p) => `${p.name} ${p.key}`.toLowerCase().includes(search.toLowerCase()));

  // Stars the project without opening it.
  const handleStar = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleStar(id));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Projects</h1>
        <button onClick={() => setShowCreate(true)} className="h-9 px-4 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center justify-center gap-1">
          <Plus size={18} /> Create project
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects"
          className="w-full h-9 rounded-md border border-field bg-transparent pl-9 pr-3 text-sm text-fg placeholder:text-muted outline-none focus:border-brand"
        />
      </div>

      {loading && !loaded ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-36" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface py-14 px-4 text-center">
          <div className="mx-auto mb-4 h-14 w-14 rounded-xl bg-brand/15 text-brand flex items-center justify-center"><Briefcase size={28} /></div>
          <p className="font-semibold">{items.length ? 'No projects match your search' : 'No projects yet'}</p>
          {!items.length && <p className="text-sm text-muted mt-1">Create your first project to start planning sprints.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p, idx) => (
              <Link key={p._id} to={`/projects/${p._id}`} style={{ animationDelay: `${idx * 60}ms` }} className="animate-fade-up rounded-lg border border-line bg-surface p-4 hover:bg-surface-2 hover:-translate-y-0.5 hover:shadow-lg transition flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <ProjectIcon project={p} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate">{p.name}</p>
                  <p className="text-xs text-muted">{p.key} · Lead: {p.lead?.name || 'None'}</p>
                </div>
                <button onClick={(e) => handleStar(e, p._id)} aria-label="Star project" className="p-1 rounded hover:bg-surface-2">
                  <Star size={18} className={p.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-muted'} />
                </button>
              </div>
              <p className="text-sm text-muted line-clamp-2 min-h-10">{p.description || 'No description'}</p>
              <div className="flex items-center justify-between">
                <div className="flex -space-x-2">
                  {p.members.slice(0, 4).map((m) => (
                    <span key={m.user._id} className="ring-2 ring-surface rounded-full"><Avatar user={m.user} size={26} /></span>
                  ))}
                </div>
                <span className="text-xs text-muted flex items-center gap-1"><Users size={14} /> {p.members.length}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}

