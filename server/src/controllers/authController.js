import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import sendEmail from '../utils/sendEmail.js';
import { verificationEmail, resetEmail } from '../utils/emailTemplates.js';
import { generateCode, generateToken, hashValue } from '../utils/codes.js';
import { sendTokenCookie, clearTokenCookie } from '../utils/token.js';

const AVATAR_COLORS = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2'];

// Picks a random avatar color for a new user.
const randomColor = () => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

// Returns "admin" for the very first verified user, otherwise "user".
const getInitialRole = async () => ((await User.countDocuments({ isVerified: true })) === 0 ? 'admin' : 'user');

// Fetches JSON from a URL (used to talk to Google).
const getJson = async (url, options) => (await fetch(url, options)).json();

// Creates a 6-digit code, stores its hash on the user and emails the code.
const issueVerificationCode = async (user) => {
  const code = generateCode();
  user.verifyCodeHash = hashValue(code);
  user.verifyCodeExpires = Date.now() + 10 * 60 * 1000;
  await user.save();
  await sendEmail({ to: user.email, ...verificationEmail(user.name, code) });
};

// Registers an unverified account and emails a verification code.
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  let user = await User.findOne({ email });
  if (user?.isVerified) throw new ApiError(409, 'That email is already registered');
  if (!user) user = new User({ email, avatarColor: randomColor() });

  user.name = name;
  user.password = password;
  await issueVerificationCode(user);

  res.status(201).json({ email, message: 'Verification code sent' });
});

// Checks the emailed code, activates the account and logs the user in.
export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, code } = req.body;

  const user = await User.findOne({ email }).select('+verifyCodeHash +verifyCodeExpires');
  if (!user || !user.verifyCodeHash || user.verifyCodeExpires < Date.now() || user.verifyCodeHash !== hashValue(code)) {
    throw new ApiError(400, 'Invalid or expired code');
  }

  if (!user.isVerified) user.role = await getInitialRole();
  user.isVerified = true;
  user.verifyCodeHash = undefined;
  user.verifyCodeExpires = undefined;
  await user.save();

  sendTokenCookie(res, user._id);
  res.json({ user });
});

// Sends a fresh verification code (always replies OK so emails cannot be guessed).
export const resendCode = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user && !user.isVerified) await issueVerificationCode(user);
  res.json({ message: 'If that account needs verification, a new code was sent' });
});

// Logs a user in by checking email and password.
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (user && !user.password) throw new ApiError(400, 'This account uses Google sign-in. Use "Continue with Google".');
  if (!user || !(await user.matchPassword(password))) throw new ApiError(401, 'Invalid email or password');

  if (!user.isVerified) {
    await issueVerificationCode(user);
    throw new ApiError(403, 'Please verify your email. We sent you a new code.', { needsVerification: true });
  }

  sendTokenCookie(res, user._id);
  res.json({ user });
});

// Logs in (or creates) a user from a Google access token.
export const googleLogin = asyncHandler(async (req, res) => {
  const { accessToken } = req.body;
  if (!accessToken) throw new ApiError(400, 'Google token is required');

  const info = await getJson(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`);
  if (info.aud !== process.env.GOOGLE_CLIENT_ID) throw new ApiError(401, 'Invalid Google token');

  const profile = await getJson('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!profile.email || !profile.email_verified) throw new ApiError(401, 'Google email is not verified');

  const email = profile.email.toLowerCase();
  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name: profile.name || email.split('@')[0],
      email,
      authProvider: 'google',
      isVerified: true,
      role: await getInitialRole(),
      avatarColor: randomColor(),
    });
  } else if (!user.isVerified) {
    user.isVerified = true;
    await user.save();
  }

  sendTokenCookie(res, user._id);
  res.json({ user });
});

// Emails a password-reset link (always replies OK so emails cannot be guessed).
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user && user.isVerified) {
    const token = generateToken();
    user.resetTokenHash = hashValue(token);
    user.resetTokenExpires = Date.now() + 30 * 60 * 1000;
    await user.save();
    await sendEmail({ to: user.email, ...resetEmail(user.name, `${process.env.CLIENT_URL}/reset-password/${token}`) });
  }

  res.json({ message: 'If that email exists, a reset link has been sent' });
});

// Sets a new password when the reset token from the email link is valid.
export const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    resetTokenHash: hashValue(req.params.token),
    resetTokenExpires: { $gt: Date.now() },
  }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired');

  user.password = req.body.password;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  res.json({ message: 'Password updated. You can log in now.' });
});

// Logs the user out by clearing the auth cookie.
export const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  res.json({ message: 'Logged out' });
});

// Returns the currently logged-in user.
export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

// Updates the logged-in user's name, job title and email notification setting.
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, jobTitle, emailNotifications } = req.body;
  if (typeof name === 'string' && name.trim()) req.user.name = name.trim();
  if (typeof jobTitle === 'string') req.user.jobTitle = jobTitle;
  if (typeof emailNotifications === 'boolean') req.user.emailNotifications = emailNotifications;
  await req.user.save();
  res.json({ user: req.user });
});

// Changes the logged-in user's password after verifying the current one.
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) throw new ApiError(400, 'Current password is incorrect');

  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
});

