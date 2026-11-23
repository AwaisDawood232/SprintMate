import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as auth from '../controllers/authController.js';
import * as rules from '../validators/authValidators.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Limits auth attempts to slow down brute-force attacks.
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 50 });

router.post('/register', authLimiter, rules.registerRules, validate, auth.register);
router.post('/verify-email', authLimiter, rules.verifyEmailRules, validate, auth.verifyEmail);
router.post('/resend-code', authLimiter, rules.emailRules, validate, auth.resendCode);
router.post('/login', authLimiter, rules.loginRules, validate, auth.login);
router.post('/google', authLimiter, auth.googleLogin);
router.post('/forgot-password', authLimiter, rules.emailRules, validate, auth.forgotPassword);
router.post('/reset-password/:token', authLimiter, rules.resetPasswordRules, validate, auth.resetPassword);
router.post('/logout', auth.logout);
router.get('/me', protect, auth.getMe);
router.put('/profile', protect, auth.updateProfile);
router.put('/password', protect, rules.changePasswordRules, validate, auth.changePassword);

export default router;

