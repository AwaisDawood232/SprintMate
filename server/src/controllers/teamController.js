import Project from '../models/Project.js';
import Issue from '../models/Issue.js';
import asyncHandler from '../utils/asyncHandler.js';

// Lists everyone who shares a project with the user, with roles and open/done issue counts.
export const listTeam = asyncHandler(async (req, res) => {
  const projects = await Project.find({ 'members.user': req.user._id })
    .select('name key members')
    .populate('members.user', 'name email avatarColor jobTitle');

  const counts = await Issue.aggregate([
    { $match: { project: { $in: projects.map((p) => p._id) }, assignee: { $ne: null }, type: { $ne: 'epic' } } },
    { $group: { _id: { user: '$assignee', done: { $eq: ['$status', 'done'] } }, count: { $sum: 1 } } },
  ]);

  const people = new Map();
  for (const project of projects) {
    for (const member of project.members) {
      if (!member.user) continue;
      const id = String(member.user._id);
      if (!people.has(id)) people.set(id, { user: member.user, projects: [], open: 0, done: 0 });
      people.get(id).projects.push({ _id: project._id, name: project.name, key: project.key, role: member.role });
    }
  }

  for (const c of counts) {
    const person = people.get(String(c._id.user));
    if (!person) continue;
    if (c._id.done) person.done += c.count;
    else person.open += c.count;
  }

  res.json({ people: [...people.values()].sort((a, b) => a.user.name.localeCompare(b.user.name)) });
});

