import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

// Finds the user's projects and issues whose name, title or key contains the search text.
export const search = asyncHandler(async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q.length < 2) return res.json({ issues: [], projects: [] });

  const rx = new RegExp(escapeRegex(q), 'i');
  const mine = await Project.find({ 'members.user': req.user._id }).select('name key');
  const projects = mine.filter((p) => rx.test(p.name) || rx.test(p.key)).slice(0, 5);

  const issues = await Issue.find({ project: { $in: mine.map((p) => p._id) }, $or: [{ title: rx }, { key: rx }] })
    .sort('-updatedAt')
    .limit(8)
    .select('key title type status project')
    .populate('project', 'name key');

  res.json({ issues, projects });
});


