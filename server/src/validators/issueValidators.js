import { body } from 'express-validator';
import { ISSUE_TYPES, ISSUE_STATUSES, ISSUE_PRIORITIES } from '../config/constants.js';

// Builds a rule for an optional MongoDB id field (empty values are allowed).
const optionalId = (field) => body(field).optional({ values: 'falsy' }).isMongoId().withMessage(`Invalid ${field}`);

// Rules shared by the create and update endpoints.
const shared = [
  body('description').optional().isLength({ max: 10000 }).withMessage('Description is too long'),
  body('priority').optional().isIn(ISSUE_PRIORITIES).withMessage('Invalid priority'),
  optionalId('assignee'),
  optionalId('parent'),
  optionalId('sprint'),
  body('labels').optional().isArray({ max: 10 }).withMessage('Up to 10 labels are allowed'),
  body('labels.*').isString().trim().isLength({ max: 30 }).withMessage('A label can be up to 30 characters'),
  body('storyPoints').optional({ values: 'falsy' }).isFloat({ min: 0, max: 1000 }).withMessage('Story points must be 0-1000'),
  body('startDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid start date'),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid due date'),
];

// Validation rules for creating an issue.
export const createIssueRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }).withMessage('Title is too long'),
  body('type').optional().isIn(ISSUE_TYPES).withMessage('Invalid issue type'),
  body('status').optional().isIn(ISSUE_STATUSES).withMessage('Invalid status'),
  ...shared,
];

// Validation rules for updating an issue.
export const updateIssueRules = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 200 }).withMessage('Title is too long'),
  body('status').optional().isIn(ISSUE_STATUSES).withMessage('Invalid status'),
  ...shared,
];

// Validation rules for adding a comment.
export const commentRules = [
  body('body').trim().notEmpty().withMessage('Comment cannot be empty').isLength({ max: 5000 }).withMessage('Comment is too long'),
];

