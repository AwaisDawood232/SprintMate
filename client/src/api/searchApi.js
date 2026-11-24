import api from './axios';

// Searches the user's projects and issues by text.
export const searchApi = (q) => api.get('/search', { params: { q } });

// Runs a JQL-style query.
export const runFilterApi = (query) => api.post('/filters/run', { query });

// Lists the user's saved filters.
export const listFiltersApi = () => api.get('/filters');

// Saves a filter with a name.
export const saveFilterApi = (data) => api.post('/filters', data);

// Deletes a saved filter.
export const deleteFilterApi = (id) => api.delete(`/filters/${id}`);


