// Picks a secure random integer below max using the browser's crypto generator.
const randomInt = (max) => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % max;
};

// Builds a random strong password containing lower, upper, number and symbol characters.
export const generateStrongPassword = (length = 16) => {
  const sets = ['abcdefghijkmnopqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!@#$%^&*?-_'];
  const all = sets.join('');
  const chars = sets.map((s) => s[randomInt(s.length)]);

  while (chars.length < length) chars.push(all[randomInt(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
};

// Scores a password from 0 to 4 and returns a label for the strength meter.
export const getPasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: '' };
  if (pw.length < 8) return { score: 1, label: 'Too short' };

  let score = 1;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return { score, label: ['', 'Weak', 'Fair', 'Good', 'Strong'][score] };
};

