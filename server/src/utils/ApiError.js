

// Custom error class that carries an HTTP status code and optional extra data.
class ApiError extends Error {
  // Creates an error with a status code, a message and optional extra fields for the client.
  constructor(statusCode, message, extra = {}) {
    super(message);
    this.statusCode = statusCode;
    this.extra = extra;
  }
}

export default ApiError;