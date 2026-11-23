// Escapes special regex characters so user search text is matched literally.
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default escapeRegex;

