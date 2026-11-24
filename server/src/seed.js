import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Project from './models/Project.js';
import Issue from './models/Issue.js';
import Sprint from './models/Sprint.js';
import { computeBurndown, dayStart } from './services/sprintService.js';

const DAY = 24 * 60 * 60 * 1000;

const EPICS = ['User accounts', 'Kanban board', 'Reporting'];

// [name, goal, status, startOffsetDays, endOffsetDays, committedPoints]
const SPRINTS = [
  ['DEMO Sprint 1', 'Set up accounts and the data model', 'completed', -30, -18, 18],
  ['DEMO Sprint 2', 'Projects, roles and issues', 'completed', -17, -4, 21],
  ['DEMO Sprint 3', 'Board and reports', 'active', -3, 10, 26],
  ['DEMO Sprint 4', 'Polish and documentation', 'planned'],
];

// [sprintIndex, type, title, status, priority, points, epicIndex, dayOffset (done day or due day)]
const ITEMS = [
  [0, 'story', 'Register with email verification', 'done', 'high', 5, 0, -26],
  [0, 'story', 'Login with Google', 'done', 'medium', 3, 0, -24],
  [0, 'task', 'Set up project structure', 'done', 'medium', 3, undefined, -28],
  [0, 'task', 'Design database schema', 'done', 'high', 5, undefined, -22],
  [1, 'task', 'Password reset email', 'done', 'medium', 2, 0, -15],
  [1, 'story', 'Create projects and members', 'done', 'high', 5, undefined, -12],
  [1, 'story', 'Issue hierarchy and comments', 'done', 'high', 8, undefined, -8],
  [1, 'task', 'Change history log', 'done', 'low', 3, undefined, -5],
  [2, 'bug', 'Reset link opens blank page on mobile', 'in_progress', 'highest', 2, 0, -1],
  [2, 'story', 'Drag and drop issues between columns', 'in_progress', 'high', 8, 1, 3],
  [2, 'task', 'Quick create inside a column', 'done', 'medium', 3, 1, -1],
  [2, 'task', 'Filter board by assignee', 'todo', 'low', 2, 1, 7],
  [2, 'bug', 'Card overflows on small screens', 'in_review', 'high', 1, 1, 2],
  [2, 'story', 'Status overview chart', 'done', 'medium', 5, 2, -2],
  [2, 'story', 'Workload per assignee', 'todo', 'medium', 5, 2, 9],
  [3, 'task', 'Export report as PDF', 'todo', 'lowest', 3, 2, 20],
  [3, 'task', 'Write project documentation', 'todo', 'low', 2, undefined, 22],
  [undefined, 'task', 'Keyboard shortcuts', 'todo', 'low', 3, undefined, undefined],
  [undefined, 'story', 'Email notifications', 'todo', 'medium', 5, undefined, undefined],
  [undefined, 'task', 'Dark mode polish', 'todo', 'lowest', 2, undefined, undefined],
];

// Returns a date that is the given number of days from today.
const inDays = (n) => new Date(Date.now() + n * DAY);

// Creates a demo project with sprints and issues for the account whose email is passed as an argument.
const seed = async () => {
  const email = process.argv[2]?.toLowerCase();
  if (!email) throw new Error('Usage: npm run seed -- you@example.com');

  await connectDB();
  const user = await User.findOne({ email });
  if (!user) throw new Error(`No user with email ${email}. Register first.`);

  const old = await Project.findOne({ key: 'DEMO' });
  if (old) {
    await Issue.deleteMany({ project: old._id });
    await Sprint.deleteMany({ project: old._id });
    await old.deleteOne();
  }

  const project = await Project.create({
    name: 'SprintMate Demo',
    key: 'DEMO',
    description: 'Sample project with sprints and ready-made issues for presentations.',
    lead: user._id,
    createdBy: user._id,
    members: [{ user: user._id, role: 'admin' }],
  });

  const sprintDocs = [];
  for (const [name, goal, status, start, end, committed] of SPRINTS) {
    sprintDocs.push(await Sprint.create({
      project: project._id, name, goal, status,
      ...(status !== 'planned' && {
        startDate: new Date(dayStart(inDays(start))),
        endDate: new Date(dayStart(inDays(end))),
        startedAt: inDays(start),
        committedPoints: committed,
        ...(status === 'completed' && { completedAt: inDays(end) }),
      }),
    }));
  }

  let counter = 0;
  // Creates one issue with the next project number.
  const make = (fields) => {
    counter += 1;
    return Issue.create({ project: project._id, number: counter, key: `DEMO-${counter}`, reporter: user._id, assignee: user._id, ...fields });
  };

  const epics = [];
  for (const title of EPICS) epics.push(await make({ type: 'epic', title, status: 'in_progress', priority: 'high' }));

  const created = [];
  for (const [sprintIdx, type, title, status, priority, storyPoints, epic, day] of ITEMS) {
    const when = day === undefined ? undefined : inDays(day);
    const issue = await make({
      type, title, status, priority, storyPoints,
      parent: epic === undefined ? undefined : epics[epic]._id,
      sprint: sprintIdx === undefined ? undefined : sprintDocs[sprintIdx]._id,
      dueDate: when,
      labels: type === 'bug' ? ['bug', 'urgent'] : ['feature'],
      history: status === 'done' ? [{ user: user._id, field: 'status', from: 'in_progress', to: 'done', at: when }] : [],
    });
    created.push({ sprintIdx, issue });
  }

  for (const [i, sprint] of sprintDocs.entries()) {
    if (sprint.status !== 'completed') continue;
    const mine = created.filter((c) => c.sprintIdx === i).map((c) => c.issue);
    sprint.completedPoints = mine.filter((x) => x.status === 'done').reduce((s, x) => s + x.storyPoints, 0);
    sprint.burndown = computeBurndown(sprint, mine);
    await sprint.save();
  }

  await Project.updateOne({ _id: project._id }, { issueCounter: counter, sprintCounter: SPRINTS.length });
  console.log(`Demo project created with ${counter} issues and ${SPRINTS.length} sprints for ${email}`);
};

seed()
  .catch((err) => console.error(err.message))
  .finally(() => mongoose.disconnect());

  