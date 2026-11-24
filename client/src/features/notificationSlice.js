import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { listNotificationsApi, markReadApi, markAllReadApi } from '../api/notificationApi';

// Loads the latest notifications from the server.
export const fetchNotifications = createAsyncThunk('notifications/fetch', async () => (await listNotificationsApi()).data);

// Marks one notification as read.
export const markAsRead = createAsyncThunk('notifications/read', async (id) => {
  await markReadApi(id);
  return id;
});

// Marks all notifications as read.
export const markAllAsRead = createAsyncThunk('notifications/readAll', async () => {
  await markAllReadApi();
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { items: [], unread: 0 },
  reducers: {
    // Adds a notification that just arrived through the socket.
    addNotification: (state, action) => {
      if (state.items.some((n) => n._id === action.payload._id)) return;
      state.items = [action.payload, ...state.items].slice(0, 30);
      state.unread += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (s, a) => { s.items = a.payload.notifications; s.unread = a.payload.unread; })
      .addCase(markAsRead.fulfilled, (s, a) => {
        const n = s.items.find((x) => x._id === a.payload);
        if (n && !n.read) { n.read = true; s.unread = Math.max(0, s.unread - 1); }
      })
      .addCase(markAllAsRead.fulfilled, (s) => { s.items.forEach((n) => { n.read = true; }); s.unread = 0; });
  },
});

export const { addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;

