import SavedFilter from '../models/SavedFilter.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parseQuery } from '../services/queryParser.js';
import { runQuery } from '../services/issueQuery.js';

// Runs a JQL-style query and returns the matching issues.
export const runFilter = asyncHandler(async (req, res) => {
  res.json(await runQuery(req.body.query || '', req.user));
});

// Lists the user's saved filters, newest first.
export const listFilters = asyncHandler(async (req, res) => {
  const filters = await SavedFilter.find({ owner: req.user._id }).sort('-createdAt');
  res.json({ filters });
});

// Saves a filter after checking that its query can be read.
export const saveFilter = asyncHandler(async (req, res) => {
  parseQuery(req.body.query);
  if ((await SavedFilter.countDocuments({ owner: req.user._id })) >= 30) throw new ApiError(400, 'You can save up to 30 filters');
  const filter = await SavedFilter.create({ owner: req.user._id, name: req.body.name, query: req.body.query });
  res.status(201).json({ filter });
});

// Deletes one of the user's saved filters.
export const deleteFilter = asyncHandler(async (req, res) => {
  const filter = await SavedFilter.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!filter) throw new ApiError(404, 'Filter not found');
  res.json({ message: 'Filter deleted' });
});

