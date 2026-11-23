import { body } from 'express-validator';

const ROLES = ['admin', 'member', 'viewer'];

// Validation rules for creating a project.
export const createProjectRules = [
  body('name').trim().notEmpty().withMessage('Project name is required').isLength({ max: 80 }).withMessage('Name is too long'),
  body('key').trim().toUpperCase().matches(/^[A-Z][A-Z0-9]{1,9}$/).withMessage('Key must be 2-10 letters or numbers and start with a letter'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description is too long'),
];

// Validation rules for updating a project.
export const updateProjectRules = [
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description is too long'),
  body('lead').optional().isMongoId().withMessage('Invalid lead'),
];

// Validation rules for adding a member.
export const addMemberRules = [
  body('userId').isMongoId().withMessage('Invalid user'),
  body('role').optional().isIn(ROLES).withMessage('Invalid role'),
];

// Validation rules for changing a member's role.
export const memberRoleRules = [body('role').isIn(ROLES).withMessage('Invalid role')];

