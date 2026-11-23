import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

// Searches users by name or email (used later to add people to projects).
export const searchUsers = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
    const rx = new RegExp(escapeRegex(q), 'i');
  const filter = q ? { isVerified: true, $or: [{ name: rx }, { email: rx }] } : { isVerified: true };
  const users = await User.find(filter).limit(20).sort('name');
  res.json({ users });

  
});

// Lists every user (admin only).
export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort('-createdAt');
  res.json({ users });
});

// Changes a user's global role (admin only).
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'user'].includes(role)) throw new ApiError(400, 'Invalid role');

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ user });
});


