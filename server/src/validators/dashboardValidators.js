import { body } from 'express-validator';
import { WIDGET_TYPES } from '../config/constants.js';

// Validation rules for creating a dashboard.
export const createDashboardRules = [body('name').optional().trim().isLength({ max: 60 }).withMessage('Name is too long')];

// Validation rules for renaming a dashboard or changing its widgets.
export const updateDashboardRules = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 60 }).withMessage('Name is too long'),
  body('widgets').optional().isArray({ max: 12 }).withMessage('A dashboard can hold up to 12 widgets'),
  body('widgets.*.uid').isString().isLength({ min: 1, max: 40 }).withMessage('Invalid widget'),
  body('widgets.*.type').isIn(WIDGET_TYPES).withMessage('Unknown widget type'),
  body('widgets.*.config.projectId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid project'),
  body('widgets.*.config.filterId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid filter'),
];

