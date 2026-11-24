import Project from '../models/Project.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';
import Issue from '../models/Issue.js';
import Sprint from '../models/Sprint.js';
import { notify } from '../services/notificationService.js';
import { joinProject, leaveProject } from '../sockets/index.js';

const USER_FIELDS = 'name email avatarColor jobTitle';
const POPULATE = [{ path: 'lead', select: USER_FIELDS }, { path: 'members.user', select: USER_FIELDS }];

// Compares two ids or populated documents safely.
const sameId = (a, b) => String(a?._id || a) === String(b?._id || b);

// Returns the user's role in a project (global admins count as project admins).
const roleOf = (project, user) =>
  project.members.find((m) => sameId(m.user, user._id))?.role || (user.role === 'admin' ? 'admin' : null);

// Converts a project document into the JSON shape the client expects.
const serialize = (project, user) => {
  const data = project.toJSON();
  data.myRole = roleOf(project, user);
  data.isStarred = project.starredBy.some((id) => sameId(id, user._id));
  delete data.starredBy;
  return data;
};

// Populates lead and member details, then sends the project as the response.
const respond = async (res, project, user, status = 200) => {
  await project.populate(POPULATE);
  res.status(status).json({ project: serialize(project, user) });
};

// Counts how many admins a project has.
const adminCount = (project) => project.members.filter((m) => m.role === 'admin').length;

// Creates a project; the creator becomes its lead and first admin.
export const createProject = asyncHandler(async (req, res) => {
  const { name, key, description } = req.body;
  if (await Project.findOne({ key })) throw new ApiError(409, `The key "${key}" is already taken`);

  const project = await Project.create({
    name,
    key,
    description,
    lead: req.user._id,
    createdBy: req.user._id,
    members: [{ user: req.user._id, role: 'admin' }],
  });
  joinProject(req.user._id, project._id);
  await respond(res, project, req.user, 201);
});

// Lists the user's projects (global admins can pass ?all=true to see every project).
export const listProjects = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' && req.query.all === 'true' ? {} : { 'members.user': req.user._id };

  const q = (req.query.q || '').trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { key: rx }];
  }

  const projects = await Project.find(filter).sort('-updatedAt').populate(POPULATE);
  res.json({ projects: projects.map((p) => serialize(p, req.user)) });
});

// Returns one project the user has access to.
export const getProject = asyncHandler(async (req, res) => {
  await respond(res, req.project, req.user);
});

// Updates the project name, description or lead (project admin only).
export const updateProject = asyncHandler(async (req, res) => {
  const { name, description, lead } = req.body;
  const project = req.project;

  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  if (lead) {
    if (!project.members.some((m) => sameId(m.user, lead))) throw new ApiError(400, 'The lead must be a project member');
    project.lead = lead;
  }

  await project.save();
  await respond(res, project, req.user);
});


// Deletes the project with its issues and sprints (project admin only).
export const deleteProject = asyncHandler(async (req, res) => {
  await Issue.deleteMany({ project: req.project._id });
  await Sprint.deleteMany({ project: req.project._id });
  await req.project.deleteOne();
  res.json({ message: 'Project deleted' });
});

// Stars or un-stars the project for the current user.
export const toggleStar = asyncHandler(async (req, res) => {
  const project = req.project;
  const starred = project.starredBy.some((id) => sameId(id, req.user._id));

  project.starredBy = starred
    ? project.starredBy.filter((id) => !sameId(id, req.user._id))
    : [...project.starredBy, req.user._id];

  await project.save({ timestamps: false });
  res.json({ isStarred: !starred });
});

// Adds a user to the project with a role (project admin only).
export const addMember = asyncHandler(async (req, res) => {
  const { userId, role = 'member' } = req.body;
  const project = req.project;

  const user = await User.findById(userId);
  if (!user || !user.isVerified) throw new ApiError(404, 'User not found');
  if (project.members.some((m) => sameId(m.user, userId))) throw new ApiError(409, 'User is already a member');

  project.members.push({ user: userId, role });
  await project.save();
  joinProject(userId, project._id);
  await notify({ users: [userId], actor: req.user, type: 'member_added', project, message: `${req.user.name} added you to ${project.name}` });
  await respond(res, project, req.user);
});

// Changes a member's role (project admin only, the last admin cannot be demoted).
export const updateMemberRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const project = req.project;

  const member = project.members.find((m) => sameId(m.user, req.params.userId));
  if (!member) throw new ApiError(404, 'Member not found');
  if (member.role === 'admin' && role !== 'admin' && adminCount(project) <= 1) {
    throw new ApiError(400, 'A project needs at least one admin');
  }

  member.role = role;
  await project.save();
  await respond(res, project, req.user);
});

// Removes a member; admins can remove anyone, members can remove themselves (leave).
export const removeMember = asyncHandler(async (req, res) => {
  const project = req.project;
  const { userId } = req.params;
  const isSelf = sameId(userId, req.user._id);

  if (req.projectRole !== 'admin' && !isSelf) throw new ApiError(403, 'Only a project admin can remove other members');

  const member = project.members.find((m) => sameId(m.user, userId));
  if (!member) throw new ApiError(404, 'Member not found');
  if (member.role === 'admin' && adminCount(project) <= 1) throw new ApiError(400, 'A project needs at least one admin');

  project.members = project.members.filter((m) => !sameId(m.user, userId));
  leaveProject(userId, project._id);leaveProject(userId, project._id);
  if (sameId(project.lead, userId)) project.lead = project.members.find((m) => m.role === 'admin')?.user;

  await project.save();
  await respond(res, project, req.user);
});


