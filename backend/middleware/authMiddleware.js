import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError } from '../utils/apiResponse.js';

export async function requireAuth(req, res, next) {
  try {
    const authorization = req.get('authorization') || '';
    const [scheme, token] = authorization.split(' ');
    if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Sign in to continue.');
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new ApiError(500, 'Authentication is not configured correctly.');
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user || !user.isActive) throw new ApiError(401, 'This account is unavailable. Please sign in again.');
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Your session is invalid or has expired. Please sign in again.'));
    }
    return next(error);
  }
}
