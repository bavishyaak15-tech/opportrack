import { Router } from 'express';
import { param } from 'express-validator';
import { listNotifications, markNotificationRead } from '../controllers/notificationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { asyncHandler, validate } from '../middleware/validationMiddleware.js';

const router = Router();
router.use(requireAuth);
router.get('/', asyncHandler(listNotifications));
router.put('/:id/read', validate([param('id').isMongoId().withMessage('Notification ID is invalid.')]), asyncHandler(markNotificationRead));

export default router;
