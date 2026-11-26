// import { useCallback, useEffect, useState } from 'react';
// import toast from 'react-hot-toast';
// import { Plus, Pencil, Check, Trash2, LayoutDashboard } from 'lucide-react';
// import { listDashboardsApi, createDashboardApi, updateDashboardApi, deleteDashboardApi } from '../api/dashboardApi';
// import { getError } from '../api/authApi';
// import { newId } from '../utils/dashboard';
// import WidgetCard from '../components/dashboard/WidgetCard';
// import AddWidgetModal from '../components/dashboard/AddWidgetModal';
// import Modal from '../components/common/Modal';
// import Input from '../components/common/Input';
// import Button from '../components/common/Button';
// import EmptyState from '../components/common/EmptyState';
// import Skeleton from '../components/common/Skeleton';

// // Popup that asks for the name of a new dashboard.
// function NewDashboardModal({ onCreate, onClose }) {
//   const [name, setName] = useState('');

//   // Sends the name to the page and closes the popup.
//   const handleSubmit = (e) => {
//     e.preventDefault();
//     onCreate(name.trim() || 'New dashboard');
//     onClose();
//   };

//   return (
//     <Modal title="New dashboard" onClose={onClose}>
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <Input label="Name" autoFocus maxLength={60} placeholder="e.g. Team overview" value={name} onChange={(e) => setName(e.target.value)} />
//         <div className="flex justify-end gap-2">
//           <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
//           <Button type="submit">Create</Button>
//         </div>
//       </form>
//     </Modal>
//   );
// }

// // Dashboards page: personal boards made of widgets you can add, reorder and remove.
// export default function Dashboards() {
//   const [boards, setBoards] = useState(null);
//   const [activeId, setActiveId] = useState(null);
//   const [editing, setEditing] = useState(false);
//   const [adding, setAdding] = useState(false);
//   const [creating, setCreating] = useState(false);
//   const active = boards?.find((b) => b._id === activeId) || boards?.[0];

//   // Loads the user's dashboards (the server creates a starter one the first time).
//   const load = useCallback(async () => {
//     try {
//       const { data } = await listDashboardsApi();
//       setBoards(data.dashboards);
//       setActiveId((current) => (data.dashboards.some((b) => b._id === current) ? current : data.dashboards[0]?._id));
//     } catch (err) {
//       toast.error(getError(err));
//       setBoards([]);
//     }
//   }, []);

//   useEffect(() => { load(); }, [load]);

//   // Applies a change on screen immediately, saves it, and undoes it if saving fails.
//   const persist = async (id, patch) => {
//     const previous = boards;
//     setBoards((list) => list.map((b) => (b._id === id ? { ...b, ...patch } : b)));
//     try {
//       const { data } = await updateDashboardApi(id, patch);
//       setBoards((list) => list.map((b) => (b._id === id ? data.dashboard : b)));
//     } catch (err) {
//       setBoards(previous);
//       toast.error(getError(err));
//     }
//   };

//   // Adds a widget at the end of the active dashboard.
//   const addWidget = (type, config) => persist(active._id, { widgets: [...active.widgets, { uid: newId(), type, config }] });

//   // Removes one widget from the active dashboard.
//   const removeWidget = (uid) => persist(active._id, { widgets: active.widgets.filter((w) => w.uid !== uid) });

//   // Moves a widget one place earlier (-1) or later (+1).
//   const moveWidget = (index, dir) => {
//     const widgets = [...active.widgets];
//     const target = index + dir;
//     if (target < 0 || target >= widgets.length) return;
//     [widgets[index], widgets[target]] = [widgets[target], widgets[index]];
//     persist(active._id, { widgets });
//   };

//   // Saves a new dashboard name when the field loses focus.
//   const commitName = (value) => {
//     const name = value.trim();
//     if (name && name !== active.name) persist(active._id, { name });
//   };

//   // Creates a dashboard and opens it in edit mode.
//   const createBoard = async (name) => {
//     try {
//       const { data } = await createDashboardApi(name);
//       setBoards((list) => [...list, data.dashboard]);
//       setActiveId(data.dashboard._id);
//       setEditing(true);
//     } catch (err) {
//       toast.error(getError(err));
//     }
//   };

//   // Deletes the active dashboard after confirmation.
//   const deleteBoard = async () => {
//     if (!window.confirm(`Delete "${active.name}"?`)) return;
//     try {
//       await deleteDashboardApi(active._id);
//       setEditing(false);
//       toast.success('Dashboard deleted');
//       load();
//     } catch (err) {
//       toast.error(getError(err));
//     }
//   };

//   if (!boards) {
//     return <div className="space-y-4"><Skeleton className="h-10 w-64" /><div className="grid grid-cols-1 xl:grid-cols-2 gap-4"><Skeleton className="h-64" /><Skeleton className="h-64" /></div></div>;
//   }
//   if (!active) return <EmptyState icon={LayoutDashboard} title="Could not load dashboards" text="Refresh the page and try again." />;

//   return (
//     <div className="space-y-5">
//       <div className="flex flex-col sm:flex-row sm:items-center gap-3">
//         <h1 className="flex items-center gap-3 text-2xl font-bold">
//           <span className="h-10 w-10 rounded-xl bg-teal-500/15 text-teal-500 flex items-center justify-center"><LayoutDashboard size={20} /></span>
//           Dashboards
//         </h1>
//         <span className="flex-1" />
//         {editing && (
//           <button onClick={() => setAdding(true)} className="h-10 px-4 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center justify-center gap-1">
//             <Plus size={18} /> Add widget
//           </button>
//         )}
//         <button onClick={() => setEditing(!editing)} className="h-10 px-4 rounded-md border border-field text-sm font-semibold flex items-center justify-center gap-2 hover:bg-surface-2">
//           {editing ? <><Check size={16} /> Done</> : <><Pencil size={16} /> Edit</>}
//         </button>
//       </div>

//       <div className="flex items-center gap-1 overflow-x-auto border-b border-line">
//         {boards.map((b) => (
//           <button
//             key={b._id}
//             onClick={() => { setActiveId(b._id); setEditing(false); }}
//             className={`whitespace-nowrap px-3 py-2 text-sm font-medium border-b-2 -mb-px transition ${b._id === active._id ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-fg'}`}
//           >
//             {b.name}
//           </button>
//         ))}
//         <button onClick={() => setCreating(true)} className="shrink-0 ml-1 p-1.5 rounded-md text-muted hover:bg-surface-2 hover:text-fg" title="New dashboard" aria-label="New dashboard"><Plus size={16} /></button>
//       </div>

//       {editing && (
//         <div className="animate-pop flex flex-col sm:flex-row gap-2 sm:items-center rounded-lg border border-line bg-surface p-3">
//           <input
//             key={active._id}
//             defaultValue={active.name}
//             maxLength={60}
//             onBlur={(e) => commitName(e.target.value)}
//             onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
//             aria-label="Dashboard name"
//             className="flex-1 h-9 rounded-md border border-field bg-surface px-3 text-sm text-fg outline-none focus:border-brand"
//           />
//           <button onClick={deleteBoard} className="h-9 px-3 rounded-md text-sm text-red-500 hover:bg-red-500/10 flex items-center justify-center gap-1"><Trash2 size={15} /> Delete dashboard</button>
//         </div>
//       )}

//       {active.widgets.length === 0 ? (
//         <EmptyState icon={LayoutDashboard} title="This dashboard is empty" text="Add widgets to see your work at a glance.">
//           <button onClick={() => { setEditing(true); setAdding(true); }} className="h-9 px-4 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold">Add your first widget</button>
//         </EmptyState>
//       ) : (
//         <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
//           {active.widgets.map((w, i) => (
//             <WidgetCard
//               key={w.uid}
//               widget={w}
//               index={i}
//               editing={editing}
//               isFirst={i === 0}
//               isLast={i === active.widgets.length - 1}
//               onMove={moveWidget}
//               onRemove={removeWidget}
//             />
//           ))}
//         </div>
//       )}

//       {adding && <AddWidgetModal onAdd={addWidget} onClose={() => setAdding(false)} />}
//       {creating && <NewDashboardModal onCreate={createBoard} onClose={() => setCreating(false)} />}
//     </div>
//   );
// }



import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Check, Trash2, LayoutDashboard } from 'lucide-react';
import {
  listDashboardsApi,
  createDashboardApi,
  updateDashboardApi,
  deleteDashboardApi,
} from '../api/dashboardApi';
import { getError } from '../api/authApi';
import { newId } from '../utils/dashboard';
import WidgetCard from '../components/dashboard/WidgetCard';
import AddWidgetModal from '../components/dashboard/AddWidgetModal';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import Skeleton from '../components/common/Skeleton';

// Popup that asks for the name of a new dashboard.
function NewDashboardModal({ onCreate, onClose }) {
  const [name, setName] = useState('');

  // Sends the name to the page and closes the popup.
  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(name.trim() || 'New dashboard');
    onClose();
  };

  return (
    <Modal title="New dashboard" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Name"
          autoFocus
          maxLength={60}
          placeholder="e.g. Team overview"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>

          <Button type="submit">
            Create
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// Dashboards page: personal boards made of widgets you can add, reorder and remove.
export default function Dashboards() {
  const [boards, setBoards] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [creating, setCreating] = useState(false);

  const active =
    boards?.find((b) => b._id === activeId) || boards?.[0];

  // Loads the user's dashboards.
  const load = useCallback(async () => {
    try {
      const { data } = await listDashboardsApi();

      setBoards(data.dashboards);

      setActiveId((current) =>
        data.dashboards.some((b) => b._id === current)
          ? current
          : data.dashboards[0]?._id
      );
    } catch (err) {
      toast.error(getError(err));
      setBoards([]);
    }
  }, []);

  // Load dashboards when the page first mounts.
  useEffect(() => {
    let cancelled = false;

    const fetchDashboards = async () => {
      try {
        const { data } = await listDashboardsApi();

        if (cancelled) return;

        setBoards(data.dashboards);

        setActiveId((current) =>
          data.dashboards.some((b) => b._id === current)
            ? current
            : data.dashboards[0]?._id
        );
      } catch (err) {
        if (cancelled) return;

        toast.error(getError(err));
        setBoards([]);
      }
    };

    fetchDashboards();

    return () => {
      cancelled = true;
    };
  }, []);

  // Applies a change on screen immediately, saves it, and undoes it if saving fails.
  const persist = async (id, patch) => {
    const previous = boards;

    setBoards((list) =>
      list.map((b) =>
        b._id === id ? { ...b, ...patch } : b
      )
    );

    try {
      const { data } = await updateDashboardApi(id, patch);

      setBoards((list) =>
        list.map((b) =>
          b._id === id ? data.dashboard : b
        )
      );
    } catch (err) {
      setBoards(previous);
      toast.error(getError(err));
    }
  };

  // Adds a widget at the end of the active dashboard.
  const addWidget = (type, config) => {
    persist(active._id, {
      widgets: [
        ...active.widgets,
        {
          uid: newId(),
          type,
          config,
        },
      ],
    });
  };

  // Removes one widget from the active dashboard.
  const removeWidget = (uid) => {
    persist(active._id, {
      widgets: active.widgets.filter((w) => w.uid !== uid),
    });
  };

  // Moves a widget one place earlier (-1) or later (+1).
  const moveWidget = (index, dir) => {
    const widgets = [...active.widgets];
    const target = index + dir;

    if (target < 0 || target >= widgets.length) return;

    [widgets[index], widgets[target]] = [
      widgets[target],
      widgets[index],
    ];

    persist(active._id, { widgets });
  };

  // Saves a new dashboard name when the field loses focus.
  const commitName = (value) => {
    const name = value.trim();

    if (name && name !== active.name) {
      persist(active._id, { name });
    }
  };

  // Creates a dashboard and opens it in edit mode.
  const createBoard = async (name) => {
    try {
      const { data } = await createDashboardApi(name);

      setBoards((list) => [...list, data.dashboard]);
      setActiveId(data.dashboard._id);
      setEditing(true);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Deletes the active dashboard after confirmation.
  const deleteBoard = async () => {
    if (!window.confirm(`Delete "${active.name}"?`)) return;

    try {
      await deleteDashboardApi(active._id);

      setEditing(false);
      toast.success('Dashboard deleted');

      load();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  if (!boards) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!active) {
    return (
      <EmptyState
        icon={LayoutDashboard}
        title="Could not load dashboards"
        text="Refresh the page and try again."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <h1 className="flex items-center gap-3 text-2xl font-bold">
          <span className="h-10 w-10 rounded-xl bg-teal-500/15 text-teal-500 flex items-center justify-center">
            <LayoutDashboard size={20} />
          </span>

          Dashboards
        </h1>

        <span className="flex-1" />

        {editing && (
          <button
            onClick={() => setAdding(true)}
            className="h-10 px-4 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center justify-center gap-1"
          >
            <Plus size={18} />
            Add widget
          </button>
        )}

        <button
          onClick={() => setEditing(!editing)}
          className="h-10 px-4 rounded-md border border-field text-sm font-semibold flex items-center justify-center gap-2 hover:bg-surface-2"
        >
          {editing ? (
            <>
              <Check size={16} />
              Done
            </>
          ) : (
            <>
              <Pencil size={16} />
              Edit
            </>
          )}
        </button>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto border-b border-line">
        {boards.map((b) => (
          <button
            key={b._id}
            onClick={() => {
              setActiveId(b._id);
              setEditing(false);
            }}
            className={`whitespace-nowrap px-3 py-2 text-sm font-medium border-b-2 -mb-px transition ${
              b._id === active._id
                ? 'border-brand text-brand'
                : 'border-transparent text-muted hover:text-fg'
            }`}
          >
            {b.name}
          </button>
        ))}

        <button
          onClick={() => setCreating(true)}
          className="shrink-0 ml-1 p-1.5 rounded-md text-muted hover:bg-surface-2 hover:text-fg"
          title="New dashboard"
          aria-label="New dashboard"
        >
          <Plus size={16} />
        </button>
      </div>

      {editing && (
        <div className="animate-pop flex flex-col sm:flex-row gap-2 sm:items-center rounded-lg border border-line bg-surface p-3">
          <input
            key={active._id}
            defaultValue={active.name}
            maxLength={60}
            onBlur={(e) => commitName(e.target.value)}
            onKeyDown={(e) =>
              e.key === 'Enter' && e.target.blur()
            }
            aria-label="Dashboard name"
            className="flex-1 h-9 rounded-md border border-field bg-surface px-3 text-sm text-fg outline-none focus:border-brand"
          />

          <button
            onClick={deleteBoard}
            className="h-9 px-3 rounded-md text-sm text-red-500 hover:bg-red-500/10 flex items-center justify-center gap-1"
          >
            <Trash2 size={15} />
            Delete dashboard
          </button>
        </div>
      )}

      {active.widgets.length === 0 ? (
        <EmptyState
          icon={LayoutDashboard}
          title="This dashboard is empty"
          text="Add widgets to see your work at a glance."
        >
          <button
            onClick={() => {
              setEditing(true);
              setAdding(true);
            }}
            className="h-9 px-4 rounded-md bg-brand hover:bg-brand-hover text-white text-sm font-semibold"
          >
            Add your first widget
          </button>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {active.widgets.map((w, i) => (
            <WidgetCard
              key={w.uid}
              widget={w}
              index={i}
              editing={editing}
              isFirst={i === 0}
              isLast={i === active.widgets.length - 1}
              onMove={moveWidget}
              onRemove={removeWidget}
            />
          ))}
        </div>
      )}

      {adding && (
        <AddWidgetModal
          onAdd={addWidget}
          onClose={() => setAdding(false)}
        />
      )}

      {creating && (
        <NewDashboardModal
          onCreate={createBoard}
          onClose={() => setCreating(false)}
        />
      )}
    </div>
  );
}