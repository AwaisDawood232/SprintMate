import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const POPULATE = [
  { path: 'actor', select: 'name avatarColor' },
  { path: 'issue', select: 'key title' },
  { path: 'project', select: 'name key' },
];

// Returns the latest 30 notifications and the total unread count.
export const listNotifications = asyncHandler(async (req, res) => {
  const [notifications, unread] = await Promise.all([
    Notification.find({ user: req.user._id }).sort('-createdAt').limit(30).populate(POPULATE),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);
  res.json({ notifications, unread });
});

// Marks one notification as read.
export const markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true });
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json({ message: 'Marked as read' });
});

// Marks every notification of the user as read.
export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: 'All marked as read' });
});




