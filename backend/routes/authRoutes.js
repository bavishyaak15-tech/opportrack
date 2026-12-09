import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { changePassword, getProfile, login, logout, register, updateProfile } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { asyncHandler, validate } from '../middleware/validationMiddleware.js';

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, message: { success: false, message: 'Too many sign-in attempts. Try again later.' } });
const registerLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: 'draft-8', legacyHeaders: false, message: { success: false, message: 'Too many registration attempts. Try again later.' } });

const emailValidator = body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail();
const passwordValidator = body('password').isString().isLength({ min: 8, max: 128 }).withMessage('Password must be between 8 and 128 characters.');

router.post('/register', registerLimiter, validate([
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),
  emailValidator,
  passwordValidator,
  body('college').optional().isString().isLength({ max: 160 }),
  body('major').optional().isString().isLength({ max: 120 }),
  body('academicYear').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1, max: 10 }).toInt(),
]), asyncHandler(register));

router.post('/login', loginLimiter, validate([emailValidator, body('password').isString().notEmpty()]), asyncHandler(login));
router.get('/profile', requireAuth, asyncHandler(getProfile));
router.put('/profile', requireAuth, validate([
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('college').optional().isString().isLength({ max: 160 }),
  body('major').optional().isString().isLength({ max: 120 }),
  body('academicYear').optional({ nullable: true }).isInt({ min: 1, max: 10 }).toInt(),
  body('interests').optional().custom((value) => Array.isArray(value) || typeof value === 'string').withMessage('Interests must be a list or comma-separated string.'),
  body('skills').optional().custom((value) => Array.isArray(value) || typeof value === 'string').withMessage('Skills must be a list or comma-separated string.'),
  body('emailNotifications').optional().isBoolean().toBoolean(),
]), asyncHandler(updateProfile));
router.put('/change-password', requireAuth, validate([
  body('currentPassword').isString().notEmpty(),
  body('newPassword').isString().isLength({ min: 8, max: 128 }).withMessage('New password must be between 8 and 128 characters.'),
]), asyncHandler(changePassword));
router.post('/logout', requireAuth, asyncHandler(logout));

export default router;
