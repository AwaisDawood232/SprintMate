import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';
import Sprint from '../models/Sprint.js';
import { notify } from '../services/notificationService.js';
import { emitToProject } from '../sockets/index.js';

const USER_FIELDS = 'name email avatarColor jobTitle';
const EDITABLE = ['title', 'description', 'status', 'priority', 'assignee', 'labels', 'storyPoints', 'startDate', 'dueDate', 'parent', 'sprint'];

// Everything the detail page needs: people, parent issue, comment authors and history users.
const DETAIL_POPULATE = [
  { path: 'assignee', select: USER_FIELDS },
  { path: 'reporter', select: USER_FIELDS },
  { path: 'parent', select: 'key title type' },
  { path: 'comments.author', select: USER_FIELDS },
  { path: 'history.user', select: 'name avatarColor' },
];

// Lighter populate used for lists.
const LIST_POPULATE = DETAIL_POPULATE.slice(0, 3);

// Compares two ids or populated documents safely.
const sameId = (a, b) => String(a?._id || a) === String(b?._id || b);

// Turns empty strings and undefined into null.
const blank = (v) => (v === '' || v === undefined ? null : v);

// Accepts only plain strings from the query string (blocks object injection like ?status[$ne]=x).
const str = (v) => (typeof v === 'string' && v ? v : undefined);

// Trims, lowercases and de-duplicates labels, keeping at most 10.
const cleanLabels = (labels) => [...new Set((labels || []).map((l) => String(l).trim().toLowerCase()).filter(Boolean))].slice(0, 10);

// Converts any field value into a simple string so old and new values can be compared.
const keyOf = (v) => {
  if (v == null) return '';
  if (Array.isArray(v)) return v.join(',');
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v._id || v);
};

// Converts an incoming field value into the form stored in the database.
const normalize = (field, value) => {
  if (field === 'title') return String(value).trim();
  if (field === 'description') return String(value ?? '');
  if (field === 'labels') return cleanLabels(value);
  if (field === 'storyPoints') return blank(value) === null ? null : Number(value);
  if (field === 'startDate' || field === 'dueDate') return blank(value) ? new Date(value) : null;
  return blank(value);
};

// Converts a field value into readable text for the history log.
const display = async (field, value) => {
  if (value == null || value === '' || field === 'description') return '';
  if (field === 'assignee') return (await User.findById(value).select('name'))?.name || '';
  if (field === 'parent') return (await Issue.findById(value).select('key'))?.key || '';
  if (field === 'sprint') return (await Sprint.findById(value).select('name'))?.name || '';
  if (Array.isArray(value)) return value.join(', ');
  
  return keyOf(value);
};

// Makes sure the assignee is a member of the project.
const checkAssignee = (project, assignee) => {
  if (assignee && !project.members.some((m) => sameId(m.user, assignee))) {
    throw new ApiError(400, 'The assignee must be a project member');
  }
};

// Enforces the hierarchy: epic > story/task/bug > subtask.
const checkParent = async (project, type, parentId) => {
  if (type === 'epic') {
    if (parentId) throw new ApiError(400, 'An epic cannot have a parent');
    return;
  }
  if (!parentId) {
    if (type === 'subtask') throw new ApiError(400, 'A subtask needs a parent issue');
    return;
  }
  const parent = await Issue.findById(parentId).select('project type');
  if (!parent || !sameId(parent.project, project._id)) throw new ApiError(400, 'Parent issue not found in this project');

  const allowed = type === 'subtask' ? ['story', 'task', 'bug'] : ['epic'];
  if (!allowed.includes(parent.type)) {
    throw new ApiError(400, type === 'subtask' ? 'A subtask must belong to a story, task or bug' : 'Only an epic can be the parent of a story, task or bug');
  }
};

// Makes sure the sprint belongs to the project and is not already completed.
const checkSprint = async (project, sprintId) => {
  if (!sprintId) return;
  const sprint = await Sprint.findById(sprintId).select('project status');
  if (!sprint || !sameId(sprint.project, project._id)) throw new ApiError(400, 'Sprint not found in this project');
  if (sprint.status === 'completed') throw new ApiError(400, 'Completed sprints cannot receive issues');
};

const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', in_review: 'In Review', done: 'Done' };

// Sends notifications and a live refresh to the project after an issue changed.
const announce = async (req, issue, changes) => {
  const { user: actor, project } = req;
  for (const c of changes) {
    if (c.field === 'assignee' && issue.assignee) {
      await notify({ users: [issue.assignee], actor, type: 'assigned', issue, project, message: `${actor.name} assigned ${issue.key} to you` });
    }
    if (c.field === 'status') {
      await notify({ users: [issue.assignee, issue.reporter], actor, type: 'status', issue, project, message: `${actor.name} moved ${issue.key} to ${STATUS_LABELS[c.to] || c.to}` });
    }
  }
  emitToProject(project._id, 'issue:changed', { actorId: String(actor._id), issueId: String(issue._id) });
};


// Creates an issue with the next key number of the project (member or admin only).
export const createIssue = asyncHandler(async (req, res) => {
  const { title, description, type = 'task', status = 'todo', priority = 'medium', labels, storyPoints, startDate, dueDate } = req.body;
  const assignee = blank(req.body.assignee);
  const parent = blank(req.body.parent);
  const sprint = type === 'epic' ? null : blank(req.body.sprint);
  await checkSprint(req.project, sprint);

  await checkParent(req.project, type, parent);
  checkAssignee(req.project, assignee);

  const updated = await Project.findByIdAndUpdate(req.project._id, { $inc: { issueCounter: 1 } }, { new: true });
  const issue = await Issue.create({
    project: req.project._id,
    number: updated.issueCounter,
    key: `${updated.key}-${updated.issueCounter}`,
    type,
    title,
    description,
    status,
    priority,
    assignee: assignee || undefined,
    reporter: req.user._id,
    parent: parent || undefined,
    sprint: sprint || undefined,
    labels: cleanLabels(labels),
    storyPoints: blank(storyPoints) === null ? undefined : Number(storyPoints),
    startDate: blank(startDate) ? new Date(startDate) : undefined,
    dueDate: blank(dueDate) ? new Date(dueDate) : undefined,
  });
   await announce(req, issue, assignee ? [{ field: 'assignee' }] : []);

  await issue.populate(DETAIL_POPULATE);
  res.status(201).json({ issue });
});

// Lists a project's issues with optional search and filters.
export const listIssues = asyncHandler(async (req, res) => {
  const filter = { project: req.project._id };
  const status = str(req.query.status);
  const type = str(req.query.type);
  const priority = str(req.query.priority);
  const assignee = str(req.query.assignee);
  const parent = str(req.query.parent);
  const q = str(req.query.q)?.trim();

  if (status) filter.status = status;
  if (type) filter.type = type;
  if (priority) filter.priority = priority;
  if (parent) filter.parent = parent;
  if (assignee === 'me') filter.assignee = req.user._id;
  else if (assignee === 'unassigned') filter.assignee = null;
  else if (assignee) filter.assignee = assignee;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { key: rx }];
  }

  const issues = await Issue.find(filter).sort('-number').select('-comments -history').populate(LIST_POPULATE);
  res.json({ issues });
});

// Lists issues across all of the user's projects (tab = assigned | reported | worked).
export const myIssues = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const projectIds = await Project.find({ 'members.user': me }).distinct('_id');
  const filter = { project: { $in: projectIds } };

  if (req.query.tab === 'reported') filter.reporter = me;
  else if (req.query.tab === 'worked') filter.$or = [{ reporter: me }, { assignee: me }, { 'history.user': me }];
  else filter.assignee = me;

  const issues = await Issue.find(filter)
    .sort('-updatedAt')
    .limit(30)
    .select('-comments -history')
    .populate([...LIST_POPULATE, { path: 'project', select: 'name key' }]);
  res.json({ issues });
});

// Returns one issue with its comments and history.
export const getIssue = asyncHandler(async (req, res) => {
  await req.issue.populate(DETAIL_POPULATE);
  res.json({ issue: req.issue });
});

// Updates issue fields and records every change in the history.
export const updateIssue = asyncHandler(async (req, res) => {
  const issue = req.issue;
  const patch = {};
  for (const field of EDITABLE) {
    if (req.body[field] !== undefined) patch[field] = normalize(field, req.body[field]);
  }

  if ('parent' in patch) await checkParent(req.project, issue.type, patch.parent);
  if (patch.assignee) checkAssignee(req.project, patch.assignee);
  if ('sprint' in patch) {
    if (issue.type === 'epic' && patch.sprint) throw new ApiError(400, 'An epic cannot be added to a sprint');
    await checkSprint(req.project, patch.sprint);
  }

  const changes = [];
  for (const [field, value] of Object.entries(patch)) {
    if (keyOf(issue[field]) === keyOf(value)) continue;
    changes.push({ user: req.user._id, field, from: await display(field, issue[field]), to: await display(field, value) });
    issue[field] = value;
  }

    if (changes.length) {
    issue.history.push(...changes);
    await issue.save();
    await announce(req, issue, changes);
  }

  await issue.populate(DETAIL_POPULATE);
  res.json({ issue });
});

// Deletes an issue (project admin or the reporter); its subtasks go with it.
export const deleteIssue = asyncHandler(async (req, res) => {
  const issue = req.issue;
  if (req.projectRole !== 'admin' && !sameId(issue.reporter, req.user._id)) {
    throw new ApiError(403, 'Only a project admin or the reporter can delete this issue');
  }

  if (issue.type === 'epic') await Issue.updateMany({ parent: issue._id }, { $unset: { parent: '' } });
  else await Issue.deleteMany({ parent: issue._id });

  await issue.deleteOne();
  emitToProject(req.project._id, 'issue:changed', { actorId: String(req.user._id), issueId: String(issue._id) });
  res.json({ message: 'Issue deleted' });
});


// Adds a comment to an issue.
export const addComment = asyncHandler(async (req, res) => {
  req.issue.comments.push({ author: req.user._id, body: req.body.body });
  await req.issue.save();
  await notify({ users: [req.issue.assignee, req.issue.reporter], actor: req.user, type: 'comment', issue: req.issue, project: req.project, message: `${req.user.name} commented on ${req.issue.key}` });
  emitToProject(req.project._id, 'issue:changed', { actorId: String(req.user._id), issueId: String(req.issue._id) });
  await req.issue.populate(DETAIL_POPULATE);
  res.status(201).json({ issue: req.issue });
});

// Deletes a comment (its author or a project admin).
export const deleteComment = asyncHandler(async (req, res) => {
  const comment = req.issue.comments.id(req.params.commentId);
  if (!comment) throw new ApiError(404, 'Comment not found');
  if (!sameId(comment.author, req.user._id) && req.projectRole !== 'admin') throw new ApiError(403, 'You cannot delete this comment');

  req.issue.comments.pull(comment._id);
  await req.issue.save();
  await req.issue.populate(DETAIL_POPULATE);
  res.json({ issue: req.issue });
});


