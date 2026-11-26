import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, Users, FolderKanban, ListTodo, UserPlus } from 'lucide-react';
import { teamApi } from '../api/teamApi';
import useLoader from '../hooks/useLoader';
import Loadable from '../components/common/Loadable';
import Avatar from '../components/common/Avatar';
import CountUp from '../components/common/CountUp';
import EmptyState from '../components/common/EmptyState';

// Turns the number of open issues into a workload label and color.
const workload = (open) => {
  if (open >= 8) return { label: 'Heavy load', tint: 'bg-red-500/15 text-red-500' };
  if (open >= 4) return { label: 'Busy', tint: 'bg-amber-500/15 text-amber-500' };
  if (open > 0) return { label: 'Healthy', tint: 'bg-green-500/15 text-green-500' };
  return { label: 'Available', tint: 'bg-slate-500/20 text-muted' };
};

// One person card: contact info, workload bar and the projects they share with you.
function PersonCard({ person, isMe, index }) {
  const { user, open, done } = person;
  const load = workload(open);
  const total = open + done;

  return (
    <div style={{ animationDelay: `${index * 50}ms` }} className="animate-fade-up rounded-xl border border-line bg-surface p-4 hover:-translate-y-0.5 hover:shadow-lg transition">
      <div className="flex items-center gap-3">
        <Avatar user={user} size={46} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold truncate">{user.name}{isMe && <span className="font-normal text-muted"> (you)</span>}</p>
          <p className="text-xs text-muted truncate">{user.jobTitle || user.email}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${load.tint}`}>{load.label}</span>
      </div>

      <div className="mt-4">
        <div className="h-2 rounded bg-surface-2 overflow-hidden">
          <div className="h-full rounded bg-linear-to-r from-blue-500 to-green-500 transition-all duration-700" style={{ width: total ? `${(done / total) * 100}%` : 0 }} />
        </div>
        <p className="mt-1.5 text-xs text-muted"><b className="text-fg">{open}</b> open · <b className="text-fg">{done}</b> done</p>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {person.projects.map((p) => (
          <Link key={p._id} to={`/projects/${p._id}`} className="rounded-full border border-line px-2 py-0.5 text-[11px] text-muted hover:border-brand hover:text-brand transition">
            {p.key} · {p.role}
          </Link>
        ))}
      </div>
    </div>
  );
}

// Teams page: everyone you share a project with, and how busy they are.
export default function Teams() {
  const me = useSelector((s) => s.auth.user);
  const projectCount = useSelector((s) => s.projects.items.length);
  const [search, setSearch] = useState('');
  const load = useCallback(async () => (await teamApi()).data.people, []);
  const state = useLoader(load);

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-3 text-2xl font-bold">
        <span className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center"><Users size={20} /></span>
        Teams
      </h1>

      <Loadable state={state}>
        {(people) => {
          const needle = search.trim().toLowerCase();
          const shown = people.filter((p) => !needle || `${p.user.name} ${p.user.email} ${p.user.jobTitle}`.toLowerCase().includes(needle));
          const openTotal = people.reduce((sum, p) => sum + p.open, 0);
          const stats = [
            { label: 'People', value: people.length, icon: Users, color: '#388bff' },
            { label: 'Projects', value: projectCount, icon: FolderKanban, color: '#904ee2' },
            { label: 'Open issues', value: openTotal, icon: ListTodo, color: '#e97f33' },
          ];

          return (
            <>
              <div className="grid grid-cols-3 gap-3">
                {stats.map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="animate-fade-up rounded-lg border border-line bg-surface p-3 sm:p-4">
                    <span className="h-8 w-8 rounded-lg flex items-center justify-center text-white" style={{ background: color }}><Icon size={16} /></span>
                    <p className="text-xl sm:text-2xl font-bold mt-2"><CountUp value={value} /></p>
                    <p className="text-xs text-muted">{label}</p>
                  </div>
                ))}
              </div>

              <div className="relative max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search people"
                  className="w-full h-10 rounded-md border border-field bg-transparent pl-9 pr-3 text-sm text-fg placeholder:text-muted outline-none focus:border-brand"
                />
              </div>

              {shown.length === 0 ? (
                <EmptyState icon={UserPlus} title="No people found" text="Add teammates from Project → Settings → Members." />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {shown.map((p, i) => <PersonCard key={p.user._id} person={p} isMe={p.user._id === me._id} index={i} />)}
                </div>
              )}
            </>
          );
        }}
      </Loadable>
    </div>
  );
}

