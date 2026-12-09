export function apiResponse(res, statusCode, message, data = null) {
  return res.status(statusCode).json({
    success: statusCode < 400,
    message,
    ...(data === null ? {} : { data }),
  });
}

export class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
