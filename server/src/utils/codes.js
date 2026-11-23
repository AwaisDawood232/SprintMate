

import crypto from 'crypto';

// Generates a random 6-digit numeric verification code.
export const generateCode = () => String(crypto.randomInt(100000, 1000000));

// Generates a long random token used in password-reset links.
export const generateToken = () => crypto.randomBytes(32).toString('hex');

// Hashes a code or token with SHA-256 so only the hash is stored in the database.
export const hashValue = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

