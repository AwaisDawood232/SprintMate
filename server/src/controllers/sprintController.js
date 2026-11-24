import Sprint from '../models/Sprint.js';
import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { computeBurndown } from '../services/sprintService.js';
import { emitToProject } from '../sockets/index.js';

// Adds up the story points of a list of issues (epics are not counted).
const points = (issues) => issues.filter((i) => i.type !== 'epic').reduce((sum, i) => sum + (i.storyPoints || 0), 0);

// Lists all sprints of a project, oldest first.
export const listSprints = asyncHandler(async (req, res) => {
  const sprints = await Sprint.find({ project: req.project._id }).sort('createdAt').select('-burndown');
  res.json({ sprints });
});

// Creates a planned sprint with an automatic name like "SPR Sprint 3".
export const createSprint = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.project._id, { $inc: { sprintCounter: 1 } }, { new: true });
  const sprint = await Sprint.create({
    project: project._id,
    name: req.body.name?.trim() || `${project.key} Sprint ${project.sprintCounter}`,
    goal: req.body.goal || '',
  });
  res.status(201).json({ sprint });
});

// Edits a sprint's name, goal or dates (not allowed once it is completed).
export const updateSprint = asyncHandler(async (req, res) => {
  const sprint = req.sprint;
  if (sprint.status === 'completed') throw new ApiError(400, 'A completed sprint cannot be edited');

  const { name, goal, startDate, endDate } = req.body;
  if (name !== undefined) sprint.name = name;
  if (goal !== undefined) sprint.goal = goal;
  if (startDate !== undefined) sprint.startDate = startDate ? new Date(startDate) : undefined;
  if (endDate !== undefined) sprint.endDate = endDate ? new Date(endDate) : undefined;
  if (sprint.startDate && sprint.endDate && sprint.endDate < sprint.startDate) throw new ApiError(400, 'The end date must be after the start date');

  await sprint.save();
  res.json({ sprint });
});

// Deletes a planned sprint and sends its issues back to the backlog.
export const deleteSprint = asyncHandler(async (req, res) => {
  if (req.sprint.status !== 'planned') throw new ApiError(400, 'Only planned sprints can be deleted');
  await Issue.updateMany({ sprint: req.sprint._id }, { sprint: null });
  await req.sprint.deleteOne();
  res.json({ message: 'Sprint deleted' });
});

// Starts a planned sprint: saves dates and goal and records the committed story points.
export const startSprint = asyncHandler(async (req, res) => {
  const sprint = req.sprint;
  if (sprint.status !== 'planned') throw new ApiError(400, 'Only a planned sprint can be started');
  if (await Sprint.exists({ project: sprint.project, status: 'active' })) throw new ApiError(409, 'Another sprint is already active. Complete it first.');

  const { name, goal, startDate, endDate } = req.body;
  if (new Date(endDate) <= new Date(startDate)) throw new ApiError(400, 'The end date must be after the start date');

  sprint.startDate = new Date(startDate);
  sprint.endDate = new Date(endDate);
  if (name?.trim()) sprint.name = name.trim();
  if (goal !== undefined) sprint.goal = goal;
  sprint.committedPoints = points(await Issue.find({ sprint: sprint._id }));
  sprint.status = 'active';
  sprint.startedAt = new Date();

  await sprint.save();
  emitToProject(sprint.project, 'issue:changed', { actorId: String(req.user._id) });
  res.json({ sprint });
});

// Completes the active sprint, saves its burndown and moves unfinished issues away.
export const completeSprint = asyncHandler(async (req, res) => {
  const sprint = req.sprint;
  if (sprint.status !== 'active') throw new ApiError(400, 'Only an active sprint can be completed');

  const { moveTo } = req.body;
  let target = null;
  if (moveTo && moveTo !== 'backlog') {
    target = await Sprint.findOne({ _id: moveTo, project: sprint.project, status: 'planned' });
    if (!target) throw new ApiError(400, 'Choose a planned sprint or the backlog');
  }

  const issues = await Issue.find({ sprint: sprint._id });
  const open = issues.filter((i) => i.status !== 'done');

  sprint.status = 'completed';
  sprint.completedAt = new Date();
  sprint.completedPoints = points(issues.filter((i) => i.status === 'done'));
  sprint.burndown = computeBurndown(sprint, issues);
  await sprint.save();

  await Issue.updateMany({ _id: { $in: open.map((i) => i._id) } }, { sprint: target ? target._id : null });
  emitToProject(sprint.project, 'issue:changed', { actorId: String(req.user._id) });
  res.json({ sprint, movedIssues: open.length });
});

// Returns the burndown data (saved for completed sprints, calculated live for active ones).
export const getBurndown = asyncHandler(async (req, res) => {
  const sprint = req.sprint;
  if (sprint.status === 'planned') return res.json({ burndown: [] });
  if (sprint.status === 'completed' && sprint.burndown.length) return res.json({ burndown: sprint.burndown });

  const issues = await Issue.find({ sprint: sprint._id });
  res.json({ burndown: computeBurndown(sprint, issues) });
});


