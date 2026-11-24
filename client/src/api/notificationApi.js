import api from './axios';

// Loads the latest notifications and the unread count.
export const listNotificationsApi = () => api.get('/notifications');

// Marks one notification as read.
export const markReadApi = (id) => api.put(`/notifications/${id}/read`);

// Marks all notifications as read.
export const markAllReadApi = () => api.put('/notifications/read-all');

