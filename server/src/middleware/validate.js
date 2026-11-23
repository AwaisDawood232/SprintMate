import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

// Stops the request with a 400 error if any validation rule failed.
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) throw new ApiError(400, result.array()[0].msg);
  next();
};

export default validate;

