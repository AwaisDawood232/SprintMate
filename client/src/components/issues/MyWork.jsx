import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Clock } from 'lucide-react';
import { myIssuesApi } from '../../api/issueApi';
import IssueRow from './IssueRow';

const TABS = [
  { id: 'assigned', label: 'Assigned to you' },
  { id: 'reported', label: 'Reported by you' },
  { id: 'worked', label: 'Worked on' },
];

// "Your work" section: tabs listing the user's issues across all projects.
export default function MyWork() {
  const version = useSelector((s) => s.issues.version);
  const [tab, setTab] = useState('assigned');
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reloads the list when the tab changes or any issue changes anywhere.
  useEffect(() => {
    let cancelled = false;
    // setLoading(true);
    myIssuesApi(tab)
      .then(({ data }) => { if (!cancelled) setIssues(data.issues); })
      .catch(() => { if (!cancelled) setIssues([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [tab, version]);

  return (
    <section>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <h2 className="text-lg font-semibold">Your work</h2>
        <div className="flex gap-1 rounded-lg bg-surface-2 p-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-md text-sm font-medium ${tab === t.id ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : issues.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface py-12 px-4 text-center">
          <div className="mx-auto mb-4 h-14 w-14 rounded-xl bg-brand/15 text-brand flex items-center justify-center"><Clock size={28} /></div>
          <p className="font-semibold">Nothing here yet</p>
          <p className="text-sm text-muted mt-1">Issues assigned to you or created by you will appear here.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-line bg-surface divide-y divide-line">
          {issues.map((i) => <IssueRow key={i._id} issue={i} showProject />)}
        </div>
      )}
    </section>
  );
}

