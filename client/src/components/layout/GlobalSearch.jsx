import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, Loader2, ArrowRight } from 'lucide-react';
import { searchApi } from '../../api/searchApi';
import { TypeIcon, StatusBadge } from '../issues/IssueBadges';
import ProjectIcon from '../projects/ProjectIcon';

const EMPTY = { issues: [], projects: [] };

// Top-bar search: live results, keyboard control and a full-screen overlay on phones.
export default function GlobalSearch() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [q, setQ] = useState('');
  const [data, setData] = useState(EMPTY);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [loading, setLoading] = useState(false);

  const term = q.trim();
  const items = [
    ...data.projects.map((p) => ({ id: p._id, to: `/projects/${p._id}`, project: p })),
    ...data.issues.map((i) => ({ id: i._id, to: `/issues/${i._id}`, issue: i })),
  ];
  const showPanel = open && term.length >= 2;

  // Searches 250ms after the user stops typing.
useEffect(() => {
  let cancelled = false;

  if (term.length < 2) {
    const timer = setTimeout(() => {
      if (!cancelled) {
        setData(EMPTY);
        setLoading(false);
      }
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }

  const timer = setTimeout(() => {
    setLoading(true);

    searchApi(term)
      .then(({ data: res }) => {
        if (!cancelled) {
          setData(res);
          setCursor(0);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
  }, 250);

  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}, [term]);

  // Focuses the search with "/" or Ctrl+K from anywhere in the app.
  useEffect(() => {
    // Handles the global keyboard shortcut.
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      const shortcut = (e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k');
      if (!shortcut) return;
      e.preventDefault();
      if (window.innerWidth < 640) setMobile(true);
      setOpen(true);
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Focuses the input as soon as the mobile overlay opens.
  useEffect(() => {
    if (mobile) inputRef.current?.focus();
  }, [mobile]);

  // Closes the dropdown, clears the text and leaves the mobile overlay.
  const close = () => {
    setOpen(false);
    setMobile(false);
    setQ('');
    inputRef.current?.blur();
  };

  // Opens the chosen result.
  const go = (item) => {
    navigate(item.to);
    close();
  };

  // Handles arrow keys, Enter and Escape inside the input.
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') return close();
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, items.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    if (e.key === 'Enter' && items[cursor]) go(items[cursor]);
    return undefined;
  };

  // Draws one result row (a project or an issue).
  const renderRow = (item, index) => (
    <button
      key={item.id}
      type="button"
      onMouseEnter={() => setCursor(index)}
      onClick={() => go(item)}
      className={`w-full flex items-center gap-3 px-3 py-2 text-left text-sm ${cursor === index ? 'bg-brand/15' : ''}`}
    >
      {item.project ? (
        <>
          <ProjectIcon project={item.project} size={22} />
          <span className="flex-1 truncate font-medium">{item.project.name}</span>
          <span className="text-xs text-muted">{item.project.key}</span>
        </>
      ) : (
        <>
          <TypeIcon type={item.issue.type} />
          <span className="text-xs text-muted w-16 shrink-0 truncate">{item.issue.key}</span>
          <span className="flex-1 truncate">{item.issue.title}</span>
          <span className="hidden sm:block"><StatusBadge status={item.issue.status} /></span>
        </>
      )}
    </button>
  );

  return (
    <>
      {!mobile && (
        <button onClick={() => { setMobile(true); setOpen(true); }} className="sm:hidden p-2 rounded-md text-muted hover:bg-surface-2" aria-label="Search">
          <Search size={20} />
        </button>
      )}

      {open && <div className="fixed inset-0 z-40" onClick={close} />}

      <div
        className={
          mobile
            ? 'fixed inset-x-0 top-0 z-50 h-14 bg-surface border-b border-line px-3 flex items-center gap-2'
            : 'hidden sm:block relative z-50 flex-1 max-w-xl mx-auto'
        }
      >
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search issues and projects"
            className="w-full h-9 rounded-md border border-field bg-transparent pl-9 pr-9 text-sm text-fg placeholder:text-muted outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
          {loading ? (
            <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted" />
          ) : (
            !q && <kbd className="hidden lg:block absolute right-2 top-1/2 -translate-y-1/2 rounded border border-line px-1.5 text-[10px] text-muted">/</kbd>
          )}
        </div>
        {mobile && <button onClick={close} className="p-2 text-muted" aria-label="Close search"><X size={20} /></button>}

        {showPanel && (
          <div className="absolute left-0 right-0 top-full mt-1 max-h-[70vh] overflow-y-auto rounded-lg border border-line bg-surface shadow-2xl animate-pop">
            {data.projects.length > 0 && <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Projects</p>}
            {data.projects.map((_, i) => renderRow(items[i], i))}
            {data.issues.length > 0 && <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Issues</p>}
            {data.issues.map((_, i) => renderRow(items[data.projects.length + i], data.projects.length + i))}
            {!loading && items.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">No results for "{term}"</p>}
            <Link
              to={`/filters?q=${encodeURIComponent(`text ~ "${term.replace(/"/g, '')}"`)}`}
              onClick={close}
              className="flex items-center justify-between border-t border-line px-3 py-2.5 text-sm text-brand hover:bg-surface-2"
            >
              Advanced search in Filters <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}


