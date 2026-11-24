import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Bell, BellOff, CheckCheck, UserPlus, MessageSquare, ArrowRightLeft, Users } from 'lucide-react';
import { markAsRead, markAllAsRead } from '../../features/notificationSlice';
import Avatar from '../common/Avatar';

const ICONS = { assigned: UserPlus, comment: MessageSquare, status: ArrowRightLeft, member_added: Users };
const TINTS = { assigned: 'bg-blue-500', comment: 'bg-violet-500', status: 'bg-emerald-500', member_added: 'bg-amber-500' };

// Bell icon with an unread badge and a dropdown list of notifications.
export default function NotificationBell() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, unread } = useSelector((s) => s.notifications);
  const [open, setOpen] = useState(false);
  const [ring, setRing] = useState(false);
  const previous = useRef(unread);

  // Wiggles the bell whenever the unread count goes up.
  useEffect(() => {
    const increased = unread > previous.current;
    previous.current = unread;
    if (!increased) return undefined;
    setRing(true);
    const t = setTimeout(() => setRing(false), 700);
    return () => clearTimeout(t);
  }, [unread]);

  // Marks a notification as read and opens the issue or project it is about.
  const openItem = (n) => {
    if (!n.read) dispatch(markAsRead(n._id));
    setOpen(false);
    if (n.issue) navigate(`/issues/${n.issue._id}`);
    else if (n.project) navigate(`/projects/${n.project._id}`);
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2 rounded-md text-muted hover:bg-surface-2 hover:text-fg" aria-label="Notifications">
        <Bell size={18} className={ring ? 'animate-wiggle' : ''} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="fixed inset-x-2 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-96 z-50 rounded-lg border border-line bg-surface shadow-2xl animate-pop">
            <div className="flex items-center justify-between px-4 py-3 border-b border-line">
              <h2 className="font-semibold text-sm">Notifications</h2>
              {unread > 0 && (
                <button onClick={() => dispatch(markAllAsRead())} className="flex items-center gap-1 text-xs text-brand hover:underline">
                  <CheckCheck size={14} /> Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-[60vh] overflow-y-auto">
              {items.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted">
                  <BellOff className="mx-auto mb-2" size={24} /> You're all caught up
                </div>
              ) : (
                items.map((n) => {
                  const Icon = ICONS[n.type] || Bell;
                  return (
                    <button key={n._id} onClick={() => openItem(n)} className={`w-full flex gap-3 px-4 py-3 text-left hover:bg-surface-2 border-b border-line last:border-b-0 ${n.read ? '' : 'bg-brand/5'}`}>
                      <span className="relative shrink-0">
                        <Avatar user={n.actor} size={34} />
                        <span className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full ${TINTS[n.type]} text-white flex items-center justify-center ring-2 ring-surface`}><Icon size={9} /></span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm">{n.message}</span>
                        {n.issue && <span className="block text-xs text-muted truncate">{n.issue.key} {n.issue.title}</span>}
                        <span className="block text-[11px] text-muted mt-0.5">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                      </span>
                      {!n.read && <span className="h-2 w-2 mt-1.5 rounded-full bg-brand shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

