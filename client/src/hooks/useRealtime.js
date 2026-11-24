import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { connectSocket, disconnectSocket } from '../api/socket';
import { addNotification, fetchNotifications } from '../features/notificationSlice';
import { issueChanged } from '../features/issueSlice';

// Connects the real-time socket while the user is logged in and reacts to live events.
export default function useRealtime() {
  const dispatch = useDispatch();
  const me = useSelector((s) => s.auth.user?._id);

  useEffect(() => {
    if (!me) return undefined;
    dispatch(fetchNotifications());
    const socket = connectSocket();

    // Shows a new notification in the bell and as a toast.
    const onNotification = (n) => {
      dispatch(addNotification(n));
      toast(n.message, { icon: '🔔' });
    };
    // Refreshes every list when a teammate (not me) changed an issue.
    const onIssueChanged = ({ actorId }) => {
      if (actorId !== me) dispatch(issueChanged());
    };

    socket.on('notification', onNotification);
    socket.on('issue:changed', onIssueChanged);
    return () => {
      socket.off('notification', onNotification);
      socket.off('issue:changed', onIssueChanged);
      disconnectSocket();
    };
  }, [me, dispatch]);
}

