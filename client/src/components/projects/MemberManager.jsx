import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Trash2, LogOut } from 'lucide-react';
import { addMemberApi, updateMemberRoleApi, removeMemberApi, searchUsersApi } from '../../api/projectApi';
import { getError } from '../../api/authApi';
import { removeProject } from '../../features/projectSlice';
import Avatar from '../common/Avatar';

const ROLES = ['admin', 'member', 'viewer'];
const selectStyle = 'h-9 rounded-md border border-field bg-surface text-fg text-sm px-2 outline-none focus:border-brand';

// Lists project members and lets project admins add, change and remove them.
export default function MemberManager({ project, onChange }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const me = useSelector((s) => s.auth.user);
  const isAdmin = project.myRole === 'admin';
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [newRole, setNewRole] = useState('member');

  const memberIds = new Set(project.members.map((m) => m.user._id));

  // Searches users 300ms after the admin stops typing.
  useEffect(() => {
    if (query.trim().length < 2) return ;
    const timer = setTimeout(() => {
      searchUsersApi(query.trim()).then(({ data }) => setResults(data.users)).catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Adds the chosen user to the project with the selected role.
  const handleAdd = async (user) => {
    try {
      const { data } = await addMemberApi(project._id, { userId: user._id, role: newRole });
      onChange(data.project);
      setQuery('');
      toast.success(`${user.name} added`);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Changes one member's role.
  const handleRole = async (member, role) => {
    try {
      const { data } = await updateMemberRoleApi(project._id, member.user._id, role);
      onChange(data.project);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Removes a member, or leaves the project when it is the current user.
  const handleRemove = async (member) => {
    const isSelf = member.user._id === me._id;
    if (!window.confirm(isSelf ? 'Leave this project?' : `Remove ${member.user.name} from this project?`)) return;
    try {
      const { data } = await removeMemberApi(project._id, member.user._id);
      if (!data.project.myRole) {
        dispatch(removeProject(project._id));
        navigate('/projects');
      } else {
        onChange(data.project);
      }
    } catch (err) {
      toast.error(getError(err));
    }
  };

  return (
    <div className="space-y-4">
      {isAdmin && (
        <div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search people by name or email"
                className="w-full h-9 rounded-md border border-field bg-surface pl-9 pr-3 text-sm text-fg placeholder:text-muted outline-none focus:border-brand"
              />
            </div>
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className={`${selectStyle} capitalize`}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {query.trim().length >= 2 && (
            <ul className="mt-2 rounded-md border border-line divide-y divide-line">
              {results.filter((u) => !memberIds.has(u._id)).map((u) => (
                <li key={u._id} className="flex items-center gap-3 p-2">
                  <Avatar user={u} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{u.name}</p>
                    <p className="text-xs text-muted truncate">{u.email}</p>
                  </div>
                  <button onClick={() => handleAdd(u)} className="h-8 px-3 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold">Add</button>
                </li>
              ))}
              {results.filter((u) => !memberIds.has(u._id)).length === 0 && (
                <li className="p-3 text-sm text-muted">No users found. They must register and verify their email first.</li>
              )}
            </ul>
          )}
        </div>
      )}

      <ul className="rounded-md border border-line divide-y divide-line">
        {project.members.map((m) => {
          const isSelf = m.user._id === me._id;
          return (
            <li key={m.user._id} className="flex items-center gap-3 p-3">
              <Avatar user={m.user} size={36} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{m.user.name}{isSelf && <span className="text-muted"> (you)</span>}</p>
                <p className="text-xs text-muted truncate">{m.user.email}</p>
              </div>
              {isAdmin ? (
                <select value={m.role} onChange={(e) => handleRole(m, e.target.value)} className={`${selectStyle} capitalize`}>
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              ) : (
                <span className="text-xs capitalize rounded bg-surface-2 px-2 py-1">{m.role}</span>
              )}
              {(isAdmin || isSelf) && (
                <button onClick={() => handleRemove(m)} title={isSelf ? 'Leave project' : 'Remove'} className="p-2 rounded-md text-muted hover:bg-surface-2 hover:text-red-500">
                  {isSelf ? <LogOut size={16} /> : <Trash2 size={16} />}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

