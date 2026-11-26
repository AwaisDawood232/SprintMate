import api from './axios';

// Loads the people the user works with and their workload.
export const teamApi = () => api.get('/team');

// Loads a project's activity timeline.
export const activityApi = (projectId) => api.get(`/projects/${projectId}/activity`);


