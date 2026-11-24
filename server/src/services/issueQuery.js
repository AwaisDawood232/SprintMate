import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import Sprint from '../models/Sprint.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import escapeRegex from '../utils/escapeRegex.js';
import { ISSUE_TYPES, ISSUE_STATUSES, ISSUE_PRIORITIES } from '../config/constants.js';
import { parseQuery } from './queryParser.js';

const DAY = 24 * 60 * 60 * 1000;
const FIELD_HELP = 'status, type, priority, assignee, reporter, project, sprint, label, title, text, key, dueDate, startDate, created, updated, points';

// Query field names (lowercase) mapped to the real database field.
const FIELDS = {
  status: 'status', type: 'type', priority: 'priority', assignee: 'assignee', reporter: 'reporter', project: 'project',
  sprint: 'sprint', label: 'labels', labels: 'labels', title: 'title', summary: 'title', text: 'text', key: 'key',
  due: 'dueDate', duedate: 'dueDate', start: 'startDate', startdate: 'startDate', created: 'createdAt', updated: 'updatedAt',
  points: 'storyPoints', storypoints: 'storyPoints',
};
const ENUMS = { status: ISSUE_STATUSES, type: ISSUE_TYPES, priority: ISSUE_PRIORITIES };
const LINK_FIELDS = ['assignee', 'reporter', 'project', 'sprint'];
const DATE_FIELDS = ['dueDate', 'startDate', 'createdAt', 'updatedAt'];
const EMPTYABLE = ['assignee', 'sprint', 'labels', 'dueDate', 'startDate', 'storyPoints'];
const COMPARE = ['eq', 'ne', 'lt', 'gt', 'lte', 'gte'];
const MEMBER = ['eq', 'ne', 'in', 'nin'];
const ORDER_FIELDS = { key: 'number', created: 'createdAt', updated: 'updatedAt', due: 'dueDate', duedate: 'dueDate', points: 'storyPoints', storypoints: 'storyPoints', title: 'title', summary: 'title' };

const USER_FIELDS = 'name email avatarColor jobTitle';
const POPULATE = [
  { path: 'assignee', select: USER_FIELDS },
  { path: 'reporter', select: USER_FIELDS },
  { path: 'parent', select: 'key title type' },
  { path: 'project', select: 'name key' },
];

// Lowercases a word and removes spaces, dashes and underscores so "In Progress" equals "in_progress".
const squash = (s) => String(s).toLowerCase().replace(/[\s_-]+/g, '');

// Converts a typed value into one of the allowed values of an enum field.
const toEnum = (field, value) => {
  const hit = ENUMS[field].find((e) => squash(e) === squash(value));
  if (!hit) throw new ApiError(400, `"${value}" is not a valid ${field}. Use: ${ENUMS[field].join(', ')}`);
  return hit;
};

// Converts "today", "-7d", "+3d" or "2026-12-01" into a UTC midnight date.
const parseDate = (value) => {
  const v = String(value).toLowerCase();
  const base = new Date();
  base.setUTCHours(0, 0, 0, 0);
  if (v === 'today') return base;

  const rel = v.match(/^([+-]?\d+)d$/);
  if (rel) {
    base.setUTCDate(base.getUTCDate() + Number(rel[1]));
    return base;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    const d = new Date(`${v}T00:00:00.000Z`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  throw new ApiError(400, `Invalid date "${value}". Use YYYY-MM-DD, today or -7d`);
};

// Finds user ids by "me", exact name or exact email.
const resolveUsers = async (values, ctx) => {
  const ids = [];
  for (const v of values) {
    if (v.toLowerCase() === 'me') { ids.push(ctx.user._id); continue; }
    const rx = new RegExp(`^${escapeRegex(v)}$`, 'i');
    const found = await User.find({ isVerified: true, $or: [{ name: rx }, { email: rx }] }).select('_id');
    if (!found.length) throw new ApiError(400, `User not found: ${v}`);
    ids.push(...found.map((u) => u._id));
  }
  return ids;
};

// Turns assignee, reporter, project and sprint values into database ids.
const resolveLinks = async (field, values, ctx) => {
  if (field === 'assignee' || field === 'reporter') return resolveUsers(values, ctx);

  if (field === 'project') {
    return values.map((v) => {
      const p = ctx.projects.find((x) => x.key.toLowerCase() === v.toLowerCase() || x.name.toLowerCase() === v.toLowerCase());
      if (!p) throw new ApiError(400, `Project not found: ${v}`);
      return p._id;
    });
  }

  const projectIds = ctx.projects.map((p) => p._id);
  const ids = [];
  for (const v of values) {
    const isActive = v.toLowerCase() === 'active';
    const filter = isActive ? { status: 'active' } : { name: new RegExp(`^${escapeRegex(v)}$`, 'i') };
    const sprints = await Sprint.find({ ...filter, project: { $in: projectIds } }).select('_id');
    if (!sprints.length && !isActive) throw new ApiError(400, `Sprint not found: ${v}`);
    ids.push(...sprints.map((s) => s._id));
  }
  return ids;
};

// Converts one parsed condition into a MongoDB filter.
const buildCondition = async (cond, ctx) => {
  const field = FIELDS[cond.field.toLowerCase()];
  if (!field) throw new ApiError(400, `Unknown field "${cond.field}". Try: ${FIELD_HELP}`);
  const { op, values } = cond;
  const negative = op === 'ne' || op === 'nin';

  // Throws when the operator does not make sense for this field.
  const need = (allowed) => {
    if (!allowed.includes(op)) throw new ApiError(400, `That operator cannot be used with "${cond.field}"`);
  };

  if (op === 'empty' || op === 'notempty') {
    if (!EMPTYABLE.includes(field)) throw new ApiError(400, `"${cond.field}" cannot be used with IS EMPTY`);
    if (field === 'labels') return { 'labels.0': { $exists: op === 'notempty' } };
    return { [field]: op === 'empty' ? null : { $ne: null } };
  }

  if (ENUMS[field]) {
    need(MEMBER);
    const vals = values.map((v) => toEnum(field, v));
    return { [field]: negative ? { $nin: vals } : { $in: vals } };
  }

  if (LINK_FIELDS.includes(field)) {
    need(MEMBER);
    const ids = await resolveLinks(field, values, ctx);
    return { [field]: negative ? { $nin: ids } : { $in: ids } };
  }

  if (field === 'labels') {
    need(MEMBER);
    const vals = values.map((v) => v.toLowerCase());
    return { labels: negative ? { $nin: vals } : { $in: vals } };
  }

  if (field === 'key') {
    need(MEMBER);
    const vals = values.map((v) => v.toUpperCase());
    return { key: negative ? { $nin: vals } : { $in: vals } };
  }

  if (field === 'title' || field === 'text') {
    need(['contains', 'eq', 'ne']);
    const body = escapeRegex(values[0]);
    const rx = op === 'contains' ? new RegExp(body, 'i') : new RegExp(`^${body}$`, 'i');
    const paths = field === 'text' ? ['title', 'description', 'key'] : ['title'];
    const match = { $or: paths.map((p) => ({ [p]: rx })) };
    return op === 'ne' ? { $nor: [match] } : match;
  }

  if (DATE_FIELDS.includes(field)) {
    need(COMPARE);
    const d = parseDate(values[0]);
    const nextDay = new Date(d.getTime() + DAY);
    if (op === 'eq') return { [field]: { $gte: d, $lt: nextDay } };
    if (op === 'ne') return { [field]: { $not: { $gte: d, $lt: nextDay } } };
    if (op === 'lt') return { [field]: { $lt: d } };
    if (op === 'lte') return { [field]: { $lt: nextDay } };
    if (op === 'gt') return { [field]: { $gte: nextDay } };
    return { [field]: { $gte: d } };
  }

  need(COMPARE); // storyPoints
  const n = Number(values[0]);
  if (Number.isNaN(n)) throw new ApiError(400, `"${values[0]}" is not a number`);
  return { storyPoints: { [`$${op}`]: n } };
};

// Runs a query for a user across all of their projects and returns up to 100 issues.
export const runQuery = async (queryText, user) => {
  const { groups, order } = parseQuery(queryText);
  const projects = await Project.find({ 'members.user': user._id }).select('name key');
  const ctx = { user, projects };
  const scope = { project: { $in: projects.map((p) => p._id) } };

  const parts = [];
  for (const group of groups) {
    const conds = [];
    for (const c of group) conds.push(await buildCondition(c, ctx));
    if (conds.length) parts.push({ $and: conds });
  }
  const filter = parts.length ? { $and: [scope, { $or: parts }] } : scope;

  let sort = { updatedAt: -1 };
  if (order) {
    const path = ORDER_FIELDS[order.field.toLowerCase()];
    if (!path) throw new ApiError(400, `Cannot order by "${order.field}". Use: ${Object.keys(ORDER_FIELDS).join(', ')}`);
    sort = { [path]: order.dir === 'desc' ? -1 : 1 };
  }

  const [issues, total] = await Promise.all([
    Issue.find(filter).sort(sort).limit(100).select('-comments -history').populate(POPULATE),
    Issue.countDocuments(filter),
  ]);
  return { issues, total };
};


