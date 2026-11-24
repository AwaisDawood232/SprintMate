import Project from '../models/Project.js';
import Issue from '../models/Issue.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import Sprint from '../models/Sprint.js';

// Works out the user's role in a project (global admins count as project admins).
const getRole = (project, user) => {
  const member = project.members.find((m) => String(m.user) === String(user._id));
  return member?.role || (user.role === 'admin' ? 'admin' : null);
};

// Attaches the project and the user's role to req, or throws if the user has no access.
const attachProject = (req, project) => {
  if (!project) throw new ApiError(404, 'Project not found');
  const role = getRole(project, req.user);
  if (!role) throw new ApiError(403, 'You are not a member of this project');
  req.project = project;
  req.projectRole = role;
};

// Loads the project from :id and attaches it and the user's role to req.
export const loadProject = asyncHandler(async (req, res, next) => {
  attachProject(req, await Project.findById(req.params.id));
  next();
});

// Loads the issue from :issueId, then its project and the user's role, and attaches them to req.
export const loadIssue = asyncHandler(async (req, res, next) => {
  const issue = await Issue.findById(req.params.issueId);
  if (!issue) throw new ApiError(404, 'Issue not found');
  attachProject(req, await Project.findById(issue.project));
  req.issue = issue;
  next();
});

// Loads the sprint from :sprintId, then its project and the user's role, and attaches them to req.
export const loadSprint = asyncHandler(async (req, res, next) => {
  const sprint = await Sprint.findById(req.params.sprintId);
  if (!sprint) throw new ApiError(404, 'Sprint not found');
  attachProject(req, await Project.findById(sprint.project));
  req.sprint = sprint;
  next();
});


// Allows the request only when the user's project role is in the given list.
export const requireProjectRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.projectRole)) throw new ApiError(403, 'You do not have permission in this project');
  next();
};

