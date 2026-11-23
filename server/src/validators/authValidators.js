import { body } from 'express-validator';

// Email rule that keeps Gmail dots so it matches the address Google returns.
const emailRule = body('email').isEmail().withMessage('Enter a valid email').normalizeEmail({ gmail_remove_dots: false });

// Builds a rule that requires a password of at least 8 characters.
const passwordRule = (field = 'password') => body(field).isLength({ min: 8 }).withMessage('Password must be at least 8 characters');

// Validation rules for the register endpoint.
export const registerRules = [body('name').trim().notEmpty().withMessage('Name is required'), emailRule, passwordRule()];

// Validation rules for the login endpoint.
export const loginRules = [emailRule, body('password').notEmpty().withMessage('Password is required')];

// Validation rules for endpoints that only need an email.
export const emailRules = [emailRule];

// Validation rules for verifying the 6-digit email code.
export const verifyEmailRules = [emailRule, body('code').isNumeric().isLength({ min: 6, max: 6 }).withMessage('Enter the 6-digit code')];

// Validation rules for setting a new password from a reset link.
export const resetPasswordRules = [passwordRule()];

// Validation rules for the change-password endpoint.
export const changePasswordRules = [body('currentPassword').notEmpty().withMessage('Current password is required'), passwordRule('newPassword')];

