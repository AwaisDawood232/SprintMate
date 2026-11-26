import 'dotenv/config';
import crypto from 'crypto';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Project from './models/Project.js';
import Issue from './models/Issue.js';
import Sprint from './models/Sprint.js';
import Notification from './models/Notification.js';
import Dashboard from './models/Dashboard.js';
import { computeBurndown, dayStart } from './services/sprintService.js';

const DAY = 24 * 60 * 60 * 1000;

// The three team members (index 0 = admin, 1 = Elizabeth, 2 = Felix).
const PEOPLE = [
  { email: 'awaiskhan012005@gmail.com', name: 'Awais Dawood', role: 'admin', jobTitle: 'Project Lead', color: '#2563eb' },
  { email: 'elizabeth2claire@gmail.com', name: 'Elizabeth Claire', role: 'user', jobTitle: 'Frontend Developer', color: '#db2777' },
  { email: 'xplorifye@gmail.com', name: 'Felix', role: 'user', jobTitle: 'Backend Developer', color: '#16a34a' },
];

const EPICS = ['Authentication', 'Projects and teams', 'Issues and board', 'Sprints and reporting', 'Launch'];

// [name, goal, status, startDay, endDay, extraCommittedPoints]
const SPRINTS = [
  ['SMP Sprint 1', 'Accounts, setup and landing page', 'completed', -35, -22, 0],
  ['SMP Sprint 2', 'Projects, roles and the issue model', 'completed', -21, -8, 3],
  ['SMP Sprint 3', 'Board, backlog and live updates', 'active', -7, 7],
  ['SMP Sprint 4', 'Dashboards, workload and emails', 'planned'],
];

// [sprintIndex, type, title, status, priority, points, epicIndex, personIndex, dayOffset]
const ITEMS = [
  [0, 'story', 'Register with email verification', 'done', 'high', 5, 0, 0, -31],
  [0, 'story', 'Login with Google', 'done', 'medium', 3, 0, 2, -29],
  [0, 'task', 'Set up MongoDB Atlas and project structure', 'done', 'high', 3, 4, 0, -33],
  [0, 'task', 'Design the landing page', 'done', 'medium', 5, 4, 1, -27],
  [0, 'task', 'Password reset by email', 'done', 'medium', 2, 0, 2, -25],
  [0, 'story', 'Strong password generator', 'done', 'low', 2, 0, 1, -24],
  [1, 'story', 'Create projects with unique keys', 'done', 'high', 5, 1, 0, -19],
  [1, 'story', 'Invite members with roles', 'done', 'high', 5, 1, 1, -17],
  [1, 'story', 'Issue hierarchy: epic, story, subtask', 'done', 'highest', 8, 2, 0, -14],
  [1, 'task', 'Comments and change history', 'done', 'medium', 3, 2, 2, -12],
  [1, 'bug', 'Duplicate email check is case sensitive', 'done', 'high', 2, 0, 2, -11],
  [1, 'task', 'Light and dark theme', 'done', 'low', 3, 4, 1, -9],
  [2, 'story', 'Drag and drop Kanban board', 'done', 'highest', 8, 2, 0, -4],
  [2, 'task', 'Quick create inside a column', 'done', 'medium', 3, 2, 1, -3],
  [2, 'story', 'Backlog with sprint planning', 'in_review', 'high', 8, 3, 0, 2],
  [2, 'bug', 'Cards overflow on small screens', 'in_progress', 'high', 2, 2, 1, 1],
  [2, 'story', 'Burndown and velocity charts', 'in_progress', 'high', 5, 3, 2, 3],
  [2, 'task', 'Global search with keyboard shortcuts', 'in_review', 'medium', 3, 2, 2, 2],
  [2, 'task', 'JQL-style filter page', 'todo', 'medium', 5, 3, 1, 5],
  [2, 'bug', 'Reset link opens blank page on mobile', 'todo', 'highest', 2, 0, 2, 0],
  [2, 'story', 'Real-time notifications', 'in_progress', 'high', 5, 3, 0, 4],
  [3, 'story', 'Custom dashboards with widgets', 'todo', 'medium', 8, 3, 1, 12],
  [3, 'task', 'Team workload page', 'todo', 'medium', 3, 1, 2, 13],
  [3, 'task', 'Email notifications', 'todo', 'low', 3, 3, 0, 14],
  [3, 'task', 'Write API tests', 'todo', 'high', 5, 4, 2, 16],
  [undefined, 'task', 'Deploy to Render', 'todo', 'high', 5, 4, 0, 20],
  [undefined, 'story', 'File attachments on issues', 'todo', 'medium', 8, 2, 1],
  [undefined, 'task', 'Keyboard shortcuts help dialog', 'todo', 'low', 2, 2, 2],
  [undefined, 'task', 'Export report as PDF', 'todo', 'lowest', 3, 3, 1],
  [undefined, 'bug', 'Tooltip clipped in burndown chart', 'todo', 'low', 1, 3, 2],
  [undefined, 'task', 'Write user documentation', 'todo', 'medium', 3, 4, 0],
  [undefined, 'story', 'Two-factor authentication', 'todo', 'low', 8, 0, 0],
];

// [parentItemIndex, title, status, personIndex]
const SUBTASKS = [
  [8, 'Add parent type validation', 'done', 0],
  [8, 'Child issue list on the epic page', 'done', 1],
  [14, 'Drag issues between sprints', 'done', 0],
  [14, 'Start and complete sprint dialogs', 'in_review', 1],
  [14, 'Move-to dropdown for phones', 'todo', 2],
  [16, 'Burndown chart', 'done', 2],
  [16, 'Velocity chart', 'in_progress', 1],
  [20, 'Socket.io server setup', 'done', 0],
  [20, 'Notification bell UI', 'in_progress', 2],
];

// [itemIndex, personIndex, text, daysAgo]
const COMMENTS = [
  [12, 1, 'Looks great! The drag feels smooth on my laptop.', 3],
  [12, 2, 'Tested on my phone and touch dragging works too.', 3],
  [14, 2, 'Should unfinished issues move to the next sprint automatically?', 1],
  [14, 0, 'Yes, that is the Complete sprint dialog. You choose where they go.', 1],
  [15, 0, 'Felix, can you also check the 360px layout?', 1],
  [15, 1, 'Fixed the card width, pushing the change now.', 0],
  [16, 0, 'Please keep the ideal line dashed so it is easy to read.', 2],
  [19, 0, 'This is the top priority bug for this sprint.', 0],
  [19, 2, 'On it. I can reproduce it on Android Chrome.', 0],
  [20, 1, 'Can the bell wiggle when a new notification arrives?', 1],
];

// Returns a date that is the given number of days from today.
const inDays = (n) => new Date(Date.now() + n * DAY);

// Finds the three accounts, creating any that do not exist yet (verified, with a random password).
const ensureUsers = async () => {
  const users = [];
  for (const p of PEOPLE) {
    let user = await User.findOne({ email: p.email });
    if (!user) {
      const password = `${crypto.randomBytes(9).toString('base64url')}aA1!`;
      user = await User.create({ name: p.name, email: p.email, password, isVerified: true, role: p.role, jobTitle: p.jobTitle, avatarColor: p.color });
      console.log(`Created account for ${p.email}. They should use "Forgot password" to choose their own password.`);
    } else {
      if (p.role === 'admin') user.role = 'admin';
      if (!user.jobTitle) user.jobTitle = p.jobTitle;
      await user.save();
      if (!user.isVerified) console.warn(`Warning: ${p.email} has not verified their email yet.`);
    }
    users.push(user);
  }
  return users;
};

// Builds the whole "SprintMate Platform" project with sprints, issues, comments and notifications.
const seed = async () => {
  await connectDB();
  const users = await ensureUsers();
  const ids = users.map((u) => u._id);

  const old = await Project.findOne({ key: 'SMP' });
  if (old) {
    await Issue.deleteMany({ project: old._id });
    await Sprint.deleteMany({ project: old._id });
    await Notification.deleteMany({ project: old._id });
    await old.deleteOne();
  }
  await Dashboard.deleteMany({ owner: { $in: ids }, isDefault: true }); // They get a fresh starter dashboard

  const project = await Project.create({
    name: 'SprintMate Platform',
    key: 'SMP',
    description: 'The team project that builds SprintMate itself: auth, boards, sprints and reports.',
    lead: ids[0],
    createdBy: ids[0],
    members: [{ user: ids[0], role: 'admin' }, { user: ids[1], role: 'member' }, { user: ids[2], role: 'member' }],
    starredBy: ids,
  });

  const sprints = [];
  for (const [name, goal, status, start, end] of SPRINTS) {
    sprints.push(await Sprint.create({
      project: project._id, name, goal, status,
      ...(status !== 'planned' && {
        startDate: new Date(dayStart(inDays(start))),
        endDate: new Date(dayStart(inDays(end))),
        startedAt: inDays(start),
        ...(status === 'completed' && { completedAt: inDays(end) }),
      }),
    }));
  }

  let counter = 0;
  // Creates one issue with the next project number and key.
  const make = (fields) => {
    counter += 1;
    return Issue.create({ project: project._id, number: counter, key: `SMP-${counter}`, reporter: ids[0], ...fields });
  };

  const epics = [];
  for (const title of EPICS) {
    epics.push(await make({ type: 'epic', title, status: 'in_progress', priority: 'high', assignee: ids[0], createdAt: inDays(-36) }));
  }

  const created = [];
  for (const [s, type, title, status, priority, storyPoints, epic, who, day] of ITEMS) {
    const sprint = s === undefined ? null : sprints[s];
    const when = day === undefined ? undefined : inDays(day);
    let history = [];
    if (status === 'done') history = [{ user: ids[who], field: 'status', from: 'in_progress', to: 'done', at: when }];
    else if (status !== 'todo') history = [{ user: ids[who], field: 'status', from: 'todo', to: status, at: inDays(-1) }];

    created.push(await make({
      type, title, status, priority, storyPoints, history,
      parent: epics[epic]._id,
      sprint: sprint?._id,
      assignee: ids[who],
      dueDate: when,
      labels: [type === 'bug' ? 'bug' : type === 'story' ? 'feature' : 'task'],
      createdAt: sprint?.startedAt || inDays(-30),
    }));
  }

  for (const [parentIndex, title, status, who] of SUBTASKS) {
    const parent = created[parentIndex];
    await make({
      type: 'subtask', title, status, priority: 'medium',
      parent: parent._id, sprint: parent.sprint, assignee: ids[who], dueDate: parent.dueDate,
      history: status === 'done' ? [{ user: ids[who], field: 'status', from: 'in_progress', to: 'done', at: inDays(-2) }] : [],
      createdAt: inDays(-10),
    });
  }

  for (const [itemIndex, who, text, daysAgo] of COMMENTS) {
    await Issue.updateOne({ _id: created[itemIndex]._id }, { $push: { comments: { author: ids[who], body: text, createdAt: inDays(-daysAgo), updatedAt: inDays(-daysAgo) } } });
  }

  for (const [i, sprint] of sprints.entries()) {
    if (sprint.status === 'planned') continue;
    const list = await Issue.find({ sprint: sprint._id });
    const points = (items) => items.reduce((sum, x) => sum + (x.storyPoints || 0), 0);
    sprint.committedPoints = points(list) + (SPRINTS[i][5] || 0);
    if (sprint.status === 'completed') {
      sprint.completedPoints = points(list.filter((x) => x.status === 'done'));
      sprint.burndown = computeBurndown(sprint, list);
    }
    await sprint.save();
  }

  // [recipientIndex, actorIndex, type, itemIndex, text, hoursAgo]
  const notes = [
    [1, 0, 'assigned', 15, 'assigned {key} to you', 2],
    [1, 0, 'comment', 15, 'commented on {key}', 5],
    [2, 0, 'assigned', 19, 'assigned {key} to you', 1],
    [2, 0, 'comment', 19, 'commented on {key}', 1],
    [2, 1, 'status', 17, 'moved {key} to In Review', 6],
    [0, 1, 'status', 14, 'moved {key} to In Review', 4],
    [0, 2, 'comment', 14, 'commented on {key}', 3],
    [0, 2, 'status', 17, 'moved {key} to In Review', 7],
  ];
  await Notification.insertMany(notes.map(([to, by, type, item, text, hours]) => ({
    user: ids[to], actor: ids[by], type, issue: created[item]._id, project: project._id,
    message: `${users[by].name} ${text.replace('{key}', created[item].key)}`,
    createdAt: new Date(Date.now() - hours * 3600 * 1000),
  })));

  await Project.updateOne({ _id: project._id }, { issueCounter: counter, sprintCounter: SPRINTS.length });

  const all = await Issue.find({ project: project._id, type: { $ne: 'epic' } });
  console.log(`\nProject SMP created: ${counter} issues, ${SPRINTS.length} sprints.`);
  users.forEach((u) => {
    const mine = all.filter((x) => String(x.assignee) === String(u._id));
    console.log(`${u.name}: ${mine.filter((x) => x.status !== 'done').length} open, ${mine.filter((x) => x.status === 'done').length} done`);
  });
};

seed()
  .catch((err) => console.error(err))
  .finally(() => mongoose.disconnect());


  