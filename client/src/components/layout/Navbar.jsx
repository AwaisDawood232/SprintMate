import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, Plus, Info, Sun, Moon, LogOut, UserCog } from 'lucide-react';
import { logoutUser } from '../../features/authSlice';
import useTheme from '../../hooks/useTheme';
import Avatar from '../common/Avatar';
import Logo from '../common/Logo';
import GlobalSearch from './GlobalSearch';
import NotificationBell from './NotificationBell';
import { Link } from 'react-router-dom';

const iconBtn = 'p-2 rounded-md text-muted hover:bg-surface-2 hover:text-fg';

// Top bar: menu button, logo, search, create button, notifications, theme switch and profile menu.
export default function Navbar({ onMenuClick, onCreate }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-30 h-14 bg-surface border-b border-line flex items-center gap-2 sm:gap-3 px-3 sm:px-4">
      <button onClick={onMenuClick} className={`lg:hidden ${iconBtn}`} aria-label="Open menu"><Menu size={20} /></button>
      <Logo size={28} showText className="hidden sm:inline-flex" />
      <Logo size={28} showText={false} className="sm:hidden" />

      <div className="flex-1 sm:hidden" />
      <GlobalSearch />

      <button
        onClick={onCreate}
        className="h-9 px-3 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center gap-1"
      >
        <Plus size={18} /> <span className="hidden sm:inline">Create</span>
      </button>

      <NotificationBell />
      <button className={`hidden sm:block ${iconBtn}`} aria-label="Help"><Info size={18} /></button>
      <button onClick={toggleTheme} className={iconBtn} aria-label="Toggle theme">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="relative">
        <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Account menu"><Avatar user={user} size={32} /></button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-11 z-50 w-64 rounded-lg border border-line bg-surface shadow-xl p-2 animate-pop">
              <div className="flex items-center gap-3 p-2">
                <Avatar user={user} size={40} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg truncate">{user?.name}</p>
                  <p className="text-xs text-muted truncate">{user?.email}</p>
                  <span className="inline-block mt-1 rounded bg-brand/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand">
                    {user?.role === 'admin' ? 'Admin' : 'User'}
                  </span>
                </div>
              </div>
              <div className="border-t border-line my-1" />
               <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm text-fg hover:bg-surface-2"
              >
                <UserCog size={16} /> Profile and settings
              </Link>
              <button
                onClick={() => dispatch(logoutUser())}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm text-fg hover:bg-surface-2"
              >
                <LogOut size={16} /> Log out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

