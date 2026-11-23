const COLORS = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2', '#ca8a04', '#4f46e5'];

// Picks a stable color for a project based on its key.
export const projectColor = (key = '') => COLORS[[...key].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COLORS.length];

// Suggests a project key (like "SM") from the project name.
export const suggestKey = (name) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const raw = words.length > 1 ? words.map((w) => w[0]).join('') : (words[0] || '').slice(0, 3);
  const key = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  return /^[A-Z]/.test(key) ? key : '';
};

