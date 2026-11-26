import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { SlidersHorizontal, Play, Save, Trash2, Bookmark, HelpCircle, AlertCircle, SearchX } from 'lucide-react';
import { runFilterApi, listFiltersApi, saveFilterApi, deleteFilterApi } from '../api/searchApi';
import { getError } from '../api/authApi';
import IssueRow from '../components/issues/IssueRow';
import EmptyState from '../components/common/EmptyState';
import Skeleton from '../components/common/Skeleton';

const EXAMPLES = [
  ['My open work', 'assignee = me AND status != done'],
  ['Urgent bugs', 'type = bug AND priority IN (highest, high)'],
  ['Overdue', 'dueDate < today AND status != done ORDER BY dueDate ASC'],
  ['Active sprint', 'sprint = active'],
  ['Backlog', 'sprint IS EMPTY AND type != epic'],
  ['Text search', 'text ~ "login"'],
];

// Filters page: write a JQL-style query, run it and save it for later.
export default function Filters() {
  const [params, setParams] = useSearchParams();
  const paramQ = params.get('q');
  const version = useSelector((s) => s.issues.version);
  const firstVersion = useRef(version);
  const lastRun = useRef(null);
  const [query, setQuery] = useState(paramQ || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState([]);
  const [showSave, setShowSave] = useState(false);
  const [saveName, setSaveName] = useState('');

  // Runs a query; silent runs (live refresh) do not show the loading skeleton.
  const run = useCallback(async (text, silent = false) => {
    lastRun.current = text;
    if (!silent) setLoading(true);
    try {
      const { data } = await runFilterApi(text);
      setResult(data);
      setError('');
    } catch (err) {
      setError(getError(err));
      if (!silent) setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Runs the query that arrives in the URL (for example from the top-bar search).
  useEffect(() => {
    if (paramQ && paramQ !== lastRun.current) {
      setQuery(paramQ);
      run(paramQ);
    }
  }, [paramQ, run]);

  // Re-runs the last query when a teammate changes an issue.
  useEffect(() => {
    if (version === firstVersion.current || lastRun.current === null) return;
    run(lastRun.current, true);
  }, [version, run]);

  // Loads the saved filters once.
  useEffect(() => {
    listFiltersApi().then(({ data }) => setSaved(data.filters)).catch(() => {});
  }, []);

  // Runs the typed query and keeps it in the URL.
  const handleSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    setParams(q ? { q } : {}, { replace: true });
    run(q);
  };

  // Loads a saved filter or an example into the box and runs it.
  const applyQuery = (text) => {
    setQuery(text);
    setParams({ q: text }, { replace: true });
    run(text);
  };

  // Saves the current query under the typed name.
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await saveFilterApi({ name: saveName, query: query.trim() });
      setSaved((list) => [data.filter, ...list]);
      setSaveName('');
      setShowSave(false);
      toast.success('Filter saved');
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Deletes a saved filter after confirmation.
  const handleDelete = async (filter) => {
    if (!window.confirm(`Delete "${filter.name}"?`)) return;
    try {
      await deleteFilterApi(filter._id);
      setSaved((list) => list.filter((f) => f._id !== filter._id));
    } catch (err) {
      toast.error(getError(err));
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-3 text-2xl font-bold">
        <span className="h-10 w-10 rounded-xl bg-pink-500/15 text-pink-500 flex items-center justify-center"><SlidersHorizontal size={20} /></span>
        Filters
      </h1>

      <form onSubmit={handleSubmit} className="animate-fade-up rounded-xl border border-line bg-surface p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={500}
            spellCheck={false}
            placeholder='e.g.  assignee = me AND status != done ORDER BY dueDate ASC'
            className="flex-1 h-11 rounded-md border border-field bg-surface px-3 font-mono text-sm text-fg placeholder:text-muted outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
          <button type="submit" className="h-11 px-5 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center justify-center gap-2">
            <Play size={16} /> Search
          </button>
          {query.trim() && (
            <button type="button" onClick={() => setShowSave(!showSave)} className="h-11 px-4 rounded-md border border-field text-sm font-semibold flex items-center justify-center gap-2 hover:bg-surface-2">
              <Save size={16} /> Save
            </button>
          )}
        </div>

        {showSave && (
          <div className="flex gap-2 animate-pop">
            <input
              autoFocus
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              maxLength={60}
              placeholder="Name this filter"
              className="flex-1 h-9 rounded-md border border-brand bg-surface px-3 text-sm text-fg outline-none"
            />
            <button onClick={handleSave} disabled={!saveName.trim()} className="h-9 px-4 rounded-md bg-green-600 hover:bg-green-700 text-white text-sm font-semibold disabled:opacity-50">Save filter</button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map(([label, text]) => (
            <button type="button" key={label} onClick={() => applyQuery(text)} title={text} className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-brand hover:text-brand transition">
              {label}
            </button>
          ))}
        </div>

        <details className="text-sm">
          <summary className="flex w-fit cursor-pointer items-center gap-1.5 text-brand"><HelpCircle size={15} /> Query help</summary>
          <div className="mt-3 grid gap-3 text-xs text-muted sm:grid-cols-2">
            <div>
              <p className="font-semibold text-fg mb-1">Fields</p>
              <p>status, type, priority, assignee, reporter, project, sprint, label, title, text, key, dueDate, startDate, created, updated, points</p>
            </div>
            <div>
              <p className="font-semibold text-fg mb-1">Operators</p>
              <p><code>=</code> <code>!=</code> <code>~</code> (contains) <code>&lt;</code> <code>&gt;</code> <code>&lt;=</code> <code>&gt;=</code> <code>IN (a, b)</code> <code>NOT IN (a, b)</code> <code>IS EMPTY</code> <code>IS NOT EMPTY</code></p>
            </div>
            <div>
              <p className="font-semibold text-fg mb-1">Combine</p>
              <p><code>AND</code>, <code>OR</code>, then optionally <code>ORDER BY created DESC</code></p>
            </div>
            <div>
              <p className="font-semibold text-fg mb-1">Special values</p>
              <p><code>me</code>, <code>active</code> (sprint), <code>today</code>, <code>-7d</code>, <code>2026-12-31</code>, and "quoted text" for spaces</p>
            </div>
          </div>
        </details>
      </form>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500 animate-pop">
          <AlertCircle size={18} className="shrink-0 mt-0.5" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5 items-start">
        <section>
          {loading ? (
            <div className="space-y-2">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-11" />)}</div>
          ) : result ? (
            result.issues.length === 0 ? (
              <EmptyState icon={SearchX} title="No issues match this query" text="Try removing a condition." />
            ) : (
              <>
                <p className="text-sm text-muted mb-2">
                  {result.total > result.issues.length ? `Showing ${result.issues.length} of ${result.total} issues` : `${result.total} issue${result.total === 1 ? '' : 's'}`}
                </p>
                <div className="animate-fade-up rounded-lg border border-line bg-surface divide-y divide-line">
                  {result.issues.map((i) => <IssueRow key={i._id} issue={i} showProject />)}
                </div>
              </>
            )
          ) : (
            !error && <EmptyState icon={SlidersHorizontal} title="Run a query to see results" text="Pick an example above or write your own." />
          )}
        </section>

        <aside className="rounded-xl border border-line bg-surface p-4">
          <h2 className="flex items-center gap-2 font-semibold mb-3"><Bookmark size={16} className="text-brand" /> Saved filters</h2>
          {saved.length === 0 ? (
            <p className="text-xs text-muted">Run a query and press Save to keep it here.</p>
          ) : (
            <ul className="space-y-1">
              {saved.map((f) => (
                <li key={f._id} className="group flex items-center gap-1">
                  <button onClick={() => applyQuery(f.query)} className="min-w-0 flex-1 rounded-md px-2 py-1.5 text-left hover:bg-surface-2">
                    <span className="block text-sm font-medium truncate">{f.name}</span>
                    <span className="block text-[11px] font-mono text-muted truncate">{f.query}</span>
                  </button>
                  <button onClick={() => handleDelete(f)} className="p-1.5 rounded text-muted hover:text-red-500" aria-label="Delete filter"><Trash2 size={14} /></button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}





