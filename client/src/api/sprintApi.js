import api from './axios';

// Lists a project's sprints.
export const listSprintsApi = (projectId) => api.get(`/projects/${projectId}/sprints`);

// Creates a new planned sprint.
export const createSprintApi = (projectId, data = {}) => api.post(`/projects/${projectId}/sprints`, data);

// Edits a sprint's name, goal or dates.
export const updateSprintApi = (id, data) => api.put(`/sprints/${id}`, data);

// Deletes a planned sprint.
export const deleteSprintApi = (id) => api.delete(`/sprints/${id}`);

// Starts a sprint with its dates and goal.
export const startSprintApi = (id, data) => api.post(`/sprints/${id}/start`, data);

// Completes a sprint and moves unfinished issues to the backlog or another sprint.
export const completeSprintApi = (id, moveTo) => api.post(`/sprints/${id}/complete`, { moveTo });

// Loads the burndown data of a sprint.
export const burndownApi = (id) => api.get(`/sprints/${id}/burndown`);

