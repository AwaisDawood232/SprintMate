import Notification from '../models/Notification.js';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';
import { notificationEmail } from '../utils/emailTemplates.js';
import { emitToUser } from '../sockets/index.js';

const POPULATE = [
  { path: 'actor', select: 'name avatarColor' },
  { path: 'issue', select: 'key title' },
  { path: 'project', select: 'name key' },
];

// Only these notification types are also sent by email (status moves would be too noisy).
const EMAIL_TYPES = ['assigned', 'comment', 'member_added'];

// Emails every recipient who has email notifications switched on.
const sendEmails = async (userIds, { issue, project, message }) => {
  const recipients = await User.find({ _id: { $in: userIds }, isVerified: true, emailNotifications: { $ne: false } }).select('name email');
  const path = issue ? `/issues/${issue._id}` : `/projects/${project?._id}`;
  const link = `${process.env.CLIENT_URL}${path}`;

  const results = await Promise.allSettled(recipients.map((u) => sendEmail({ to: u.email, ...notificationEmail(u.name, message, link) })));
  results.forEach((r) => {
    if (r.status === 'rejected') console.error('Email error:', r.reason?.message);
  });
};

// Saves a notification for each recipient (never the person who caused it), pushes it live and emails it.
export const notify = async ({ users, actor, type, issue, project, message }) => {
  try {
    const targets = [...new Set(users.filter(Boolean).map(String))].filter((id) => id !== String(actor._id));
    if (!targets.length) return;

    const docs = await Notification.insertMany(
      targets.map((user) => ({ user, actor: actor._id, type, issue: issue?._id, project: project?._id, message }))
    );
    await Notification.populate(docs, POPULATE);
    for (const doc of docs) emitToUser(doc.user, 'notification', JSON.parse(JSON.stringify(doc)));

    if (EMAIL_TYPES.includes(type)) {
      sendEmails(targets, { issue, project, message }).catch((err) => console.error('Email error:', err.message));
    }
  } catch (err) {
    console.error('Notification error:', err.message); // A failed notification must never break the request
  }
};

