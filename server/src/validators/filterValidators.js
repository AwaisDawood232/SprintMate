import { body } from 'express-validator';

// Validation rules for saving a filter.
export const saveFilterRules = [
  body('name').trim().notEmpty().withMessage('Give the filter a name').isLength({ max: 60 }).withMessage('Name is too long'),
  body('query').isString().trim().notEmpty().withMessage('Write a query first').isLength({ max: 500 }).withMessage('Query is too long'),
];

// Validation rules for running a query.
export const runFilterRules = [body('query').optional().isString().isLength({ max: 500 }).withMessage('Query is too long')];


