import api from './axios';

// Lists the user's dashboards.
export const listDashboardsApi = () => api.get('/dashboards');

// Creates a new empty dashboard.
export const createDashboardApi = (name) => api.post('/dashboards', { name });

// Renames a dashboard or replaces its widgets.
export const updateDashboardApi = (id, data) => api.put(`/dashboards/${id}`, data);

// Deletes a dashboard.
export const deleteDashboardApi = (id) => api.delete(`/dashboards/${id}`);


