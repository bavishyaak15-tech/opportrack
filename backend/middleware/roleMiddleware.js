import { ApiError } from '../utils/apiResponse.js';

export function allowRoles(...roles) {
  const permitted = new Set(roles);
  return function roleMiddleware(req, res, next) {
    if (!req.user || !permitted.has(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    return next();
  };
}
