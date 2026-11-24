import { body } from 'express-validator';
import mongoose from 'mongoose';

// Validation rules for creating a sprint (everything is optional, the server names it).
export const createSprintRules = [
  body('name').optional().trim().isLength({ max: 80 }).withMessage('Name is too long'),
  body('goal').optional().trim().isLength({ max: 300 }).withMessage('Goal is too long'),
];

// Validation rules for editing a sprint.
export const updateSprintRules = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 80 }).withMessage('Name is too long'),
  body('goal').optional().trim().isLength({ max: 300 }).withMessage('Goal is too long'),
  body('startDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid start date'),
  body('endDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid end date'),
];

// Validation rules for starting a sprint (both dates are required).
export const startSprintRules = [
  body('name').optional().trim().isLength({ max: 80 }).withMessage('Name is too long'),
  body('goal').optional().trim().isLength({ max: 300 }).withMessage('Goal is too long'),
  body('startDate').isISO8601().withMessage('Start date is required'),
  body('endDate').isISO8601().withMessage('End date is required'),
];

// Validation rules for completing a sprint (where unfinished issues go).
export const completeSprintRules = [
  body('moveTo').optional({ values: 'falsy' }).custom((v) => v === 'backlog' || mongoose.isValidObjectId(v)).withMessage('Invalid destination'),
];


