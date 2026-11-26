import api from './axios';

// Pulls a readable message out of an Axios error.
export const getError = (err) => err.response?.data?.message || 'Something went wrong';

// Creates an account and triggers the verification email.
export const registerApi = (data) => api.post('/auth/register', data);

// Verifies the 6-digit code and logs the user in.
export const verifyEmailApi = (data) => api.post('/auth/verify-email', data);

// Asks the server to send a new verification code.
export const resendCodeApi = (email) => api.post('/auth/resend-code', { email });

// Logs in with email and password.
export const loginApi = (data) => api.post('/auth/login', data);

// Logs in with a Google access token.
export const googleLoginApi = (accessToken) => api.post('/auth/google', { accessToken });

// Requests a password-reset email.
export const forgotPasswordApi = (email) => api.post('/auth/forgot-password', { email });

// Sets a new password using the token from the reset email.
export const resetPasswordApi = (token, password) => api.post(`/auth/reset-password/${token}`, { password });

// Saves the user's name, job title or email notification setting.
export const updateProfileApi = (data) => api.put('/auth/profile', data);

// Changes the logged-in user's password.
export const changePasswordApi = (data) => api.put('/auth/password', data);


