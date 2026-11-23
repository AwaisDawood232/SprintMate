import api from './axios';

// Lists a project's issues (optional filters: q, status, type, assignee, parent).
export const listIssuesApi = (projectId, params) => api.get(`/projects/${projectId}/issues`, { params });

// Creates an issue inside a project.
export const createIssueApi = (projectId, data) => api.post(`/projects/${projectId}/issues`, data);

// Loads one issue with comments and history.
export const getIssueApi = (id) => api.get(`/issues/${id}`);

// Updates one or more fields of an issue.
export const updateIssueApi = (id, data) => api.put(`/issues/${id}`, data);

// Deletes an issue.
export const deleteIssueApi = (id) => api.delete(`/issues/${id}`);

// Adds a comment to an issue.
export const addCommentApi = (id, body) => api.post(`/issues/${id}/comments`, { body });

// Deletes a comment from an issue.
export const deleteCommentApi = (id, commentId) => api.delete(`/issues/${id}/comments/${commentId}`);

// Loads the user's issues for a tab: assigned, reported or worked.
export const myIssuesApi = (tab) => api.get('/issues/mine', { params: { tab } });

