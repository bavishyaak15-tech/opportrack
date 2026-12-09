import { validationResult } from 'express-validator';
import { ApiError } from '../utils/apiResponse.js';

export function validate(validators) {
  return async (req, res, next) => {
    await Promise.all(validators.map((validator) => validator.run(req)));
    const result = validationResult(req);
    if (!result.isEmpty()) {
      const details = result.array({ onlyFirstError: true }).map(({ path, param, msg, location }) => ({
        field: path || param,
        location,
        message: msg,
      }));
      return next(new ApiError(400, 'Please check the provided information.', details));
    }
    return next();
  };
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
