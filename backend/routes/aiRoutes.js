import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { extractOpportunityAnnouncement, getRecommendations } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { asyncHandler, validate } from '../middleware/validationMiddleware.js';

const router = Router();
const extractionLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false });

router.use(requireAuth);
router.post('/extract-announcement', allowRoles('faculty', 'admin'), extractionLimiter, validate([
  body('text').isString().trim().isLength({ min: 20, max: 15000 }).withMessage('Announcement must be between 20 and 15,000 characters.'),
]), asyncHandler(extractOpportunityAnnouncement));
router.get('/recommendations', allowRoles('student'), asyncHandler(getRecommendations));

export default router;
