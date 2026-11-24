import Notification from '../models/Notification.js';
import { emitToUser } from '../sockets/index.js';

const POPULATE = [
  { path: 'actor', select: 'name avatarColor' },
  { path: 'issue', select: 'key title' },
  { path: 'project', select: 'name key' },
];

// Saves a notification for each recipient (never the person who caused it) and pushes it live.
export const notify = async ({ users, actor, type, issue, project, message }) => {
  try {
    const targets = [...new Set(users.filter(Boolean).map(String))].filter((id) => id !== String(actor._id));
    if (!targets.length) return;

    const docs = await Notification.insertMany(
      targets.map((user) => ({ user, actor: actor._id, type, issue: issue?._id, project: project?._id, message }))
    );
    await Notification.populate(docs, POPULATE);
    for (const doc of docs) emitToUser(doc.user, 'notification', JSON.parse(JSON.stringify(doc)));
  } catch (err) {
    console.error('Notification error:', err.message); // A failed notification must never break the request
  }
};



