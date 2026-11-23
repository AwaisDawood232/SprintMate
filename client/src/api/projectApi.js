import api from './axios';

// Lists the logged-in user's projects.
export const listProjectsApi = (params) => api.get('/projects', { params });

// Creates a new project.
export const createProjectApi = (data) => api.post('/projects', data);

// Loads one project by id.
export const getProjectApi = (id) => api.get(`/projects/${id}`);

// Updates a project's name, description or lead.
export const updateProjectApi = (id, data) => api.put(`/projects/${id}`, data);

// Deletes a project.
export const deleteProjectApi = (id) => api.delete(`/projects/${id}`);

// Stars or un-stars a project.
export const toggleStarApi = (id) => api.post(`/projects/${id}/star`);

// Adds a member to a project.
export const addMemberApi = (id, data) => api.post(`/projects/${id}/members`, data);

// Changes a member's role.
export const updateMemberRoleApi = (id, userId, role) => api.put(`/projects/${id}/members/${userId}`, { role });

// Removes a member (or lets the user leave).
export const removeMemberApi = (id, userId) => api.delete(`/projects/${id}/members/${userId}`);

// Searches users to add to a project.
export const searchUsersApi = (q) => api.get('/users/search', { params: { q } });

