import Issue from '../models/Issue.js';
import asyncHandler from '../utils/asyncHandler.js';

const USER = 'name avatarColor';

// Builds a project timeline from issue creations, field changes and comments (newest first).
export const projectActivity = asyncHandler(async (req, res) => {
  const issues = await Issue.find({ project: req.project._id })
    .sort('-updatedAt')
    .limit(60)
    .select('key title reporter createdAt history comments')
    .populate([
      { path: 'reporter', select: USER },
      { path: 'history.user', select: USER },
      { path: 'comments.author', select: USER },
    ]);

  const events = [];
  for (const issue of issues) {
    const ref = { _id: issue._id, key: issue.key, title: issue.title };
    events.push({ kind: 'created', user: issue.reporter, issue: ref, at: issue.createdAt });
    for (const h of issue.history) events.push({ kind: 'changed', user: h.user, issue: ref, field: h.field, from: h.from, to: h.to, at: h.at });
    for (const c of issue.comments) events.push({ kind: 'commented', user: c.author, issue: ref, text: c.body.slice(0, 140), at: c.createdAt });
  }

  events.sort((a, b) => new Date(b.at) - new Date(a.at));
  res.json({ events: events.slice(0, 30) });
});


