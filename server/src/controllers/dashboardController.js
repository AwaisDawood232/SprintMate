import crypto from 'crypto';
import Dashboard from '../models/Dashboard.js';
import Project from '../models/Project.js';
import SavedFilter from '../models/SavedFilter.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const MAX_BOARDS = 10;
const NEEDS = { status: 'projectId', sprint: 'projectId', burndown: 'projectId', activity: 'projectId', filter: 'filterId' };

// Keeps only the known widget fields and checks that the required setting is present.
const cleanWidgets = (widgets = []) => {
  const cleaned = widgets.map((w) => {
    const needed = NEEDS[w.type];
    const value = needed ? w.config?.[needed] : undefined;
    if (needed && !value) throw new ApiError(400, `The ${w.type} widget needs a ${needed === 'projectId' ? 'project' : 'saved filter'}`);
    return { uid: String(w.uid), type: w.type, config: needed ? { [needed]: value } : {} };
  });
  if (new Set(cleaned.map((w) => w.uid)).size !== cleaned.length) throw new ApiError(400, 'Duplicate widget ids');
  return cleaned;
};

// Makes sure newly added widgets only use projects the user belongs to and filters the user owns.
const verifyAccess = async (widgets, user) => {
  const projectIds = [...new Set(widgets.map((w) => w.config.projectId).filter(Boolean).map(String))];
  const filterIds = [...new Set(widgets.map((w) => w.config.filterId).filter(Boolean).map(String))];

  const [projects, filters] = await Promise.all([
    Project.countDocuments({ _id: { $in: projectIds }, 'members.user': user._id }),
    SavedFilter.countDocuments({ _id: { $in: filterIds }, owner: user._id }),
  ]);
  if (projects !== projectIds.length) throw new ApiError(403, 'You can only use projects you belong to');
  if (filters !== filterIds.length) throw new ApiError(400, 'Saved filter not found');
};

// Creates the first dashboard with useful widgets based on the user's latest project.
const createStarter = async (user) => {
  const project = await Project.findOne({ 'members.user': user._id }).sort('-updatedAt').select('_id');
  const widget = (type, config = {}) => ({ uid: crypto.randomUUID(), type, config });
  const widgets = [widget('assigned')];
  if (project) widgets.push(widget('sprint', { projectId: project._id }), widget('status', { projectId: project._id }), widget('activity', { projectId: project._id }));
  await Dashboard.create({ owner: user._id, name: 'My dashboard', isDefault: true, widgets });
};

// Lists the user's dashboards (a starter dashboard is created the first time).
export const listDashboards = asyncHandler(async (req, res) => {
  let dashboards = await Dashboard.find({ owner: req.user._id }).sort('createdAt');
  if (!dashboards.length) {
    try {
      await createStarter(req.user);
    } catch (err) {
      if (err.code !== 11000) throw err; // Another request already created it
    }
    dashboards = await Dashboard.find({ owner: req.user._id }).sort('createdAt');
  }
  res.json({ dashboards });
});

// Creates an empty dashboard (up to 10 per user).
export const createDashboard = asyncHandler(async (req, res) => {
  if ((await Dashboard.countDocuments({ owner: req.user._id })) >= MAX_BOARDS) throw new ApiError(400, `You can have up to ${MAX_BOARDS} dashboards`);
  const dashboard = await Dashboard.create({ owner: req.user._id, name: req.body.name?.trim() || 'New dashboard' });
  res.status(201).json({ dashboard });
});

// Renames a dashboard and/or replaces its widget list.
export const updateDashboard = asyncHandler(async (req, res) => {
  const board = await Dashboard.findOne({ _id: req.params.id, owner: req.user._id });
  if (!board) throw new ApiError(404, 'Dashboard not found');

  if (req.body.name !== undefined) board.name = req.body.name;
  if (req.body.widgets !== undefined) {
    const widgets = cleanWidgets(req.body.widgets);
    const known = new Set(board.widgets.map((w) => w.uid));
    await verifyAccess(widgets.filter((w) => !known.has(w.uid)), req.user);
    board.widgets = widgets;
  }

  await board.save();
  res.json({ dashboard: board });
});

// Deletes one of the user's dashboards.
export const deleteDashboard = asyncHandler(async (req, res) => {
  const board = await Dashboard.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!board) throw new ApiError(404, 'Dashboard not found');
  res.json({ message: 'Dashboard deleted' });
});


