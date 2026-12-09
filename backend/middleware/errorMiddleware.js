import mongoose from 'mongoose';
import { ApiError, apiResponse } from '../utils/apiResponse.js';

export function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || 500;
  let message = error.message || 'An unexpected server error occurred.';
  let details = error.details;

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Request data failed validation.';
    details = Object.values(error.errors).map(({ path, message: issue }) => ({ field: path, message: issue }));
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${error.path}.`;
  } else if (error.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(error.keyPattern || {});
    message = fields.length ? `A record with this ${fields.join(', ')} already exists.` : 'A duplicate record already exists.';
  } else if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session is invalid or has expired. Please sign in again.';
  } else if (error instanceof SyntaxError && Object.prototype.hasOwnProperty.call(error, 'body')) {
    statusCode = 400;
    message = 'Request body contains invalid JSON.';
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large.';
  }

  if (statusCode >= 500) console.error(error);
  return apiResponse(res, statusCode, process.env.NODE_ENV === 'production' && statusCode >= 500 ? 'An unexpected server error occurred.' : message, details ? { details } : null);
}
