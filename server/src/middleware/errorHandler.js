
// Returns a 404 response for any route that does not exist.
export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

// Converts any error into a consistent JSON response.
export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';

    if (err.code === 11000) {
    status = 409;
    message = err.keyPattern?.key ? 'That project key is already taken' : 'That email is already registered';
  }
  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  }

  if (status === 500) console.error(err);
    res.status(status).json({ message, ...(err.extra || {}) });
};