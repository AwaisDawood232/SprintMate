
import jwt from 'jsonwebtoken';

// Signs a JWT for the user id and stores it in a secure httpOnly cookie.
export const sendTokenCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

// Removes the auth cookie from the browser.
export const clearTokenCookie = (res) => {
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
};