import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  approveOpportunity, deleteAdminOpportunity, getDashboard, getStatistics,
  listPendingOpportunities, listUsers, rejectOpportunity, updateUserRole,
} from '../controllers/adminController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { asyncHandler, validate } from '../middleware/validationMiddleware.js';

const router = Router();
router.use(requireAuth, allowRoles('admin'));
router.get('/dashboard', asyncHandler(getDashboard));
router.get('/users', asyncHandler(listUsers));
router.put('/users/:id/role', validate([
  param('id').isMongoId().withMessage('User ID is invalid.'),
  body('role').isIn(['student', 'faculty', 'admin']).withMessage('Role must be student, faculty, or admin.'),
]), asyncHandler(updateUserRole));
router.get('/opportunities/pending', asyncHandler(listPendingOpportunities));
router.put('/opportunities/:id/approve', validate([param('id').isMongoId()]), asyncHandler(approveOpportunity));
router.put('/opportunities/:id/reject', validate([
  param('id').isMongoId(),
  body('reason').optional().isString().isLength({ max: 1000 }),
]), asyncHandler(rejectOpportunity));
router.delete('/opportunities/:id', validate([param('id').isMongoId()]), asyncHandler(deleteAdminOpportunity));
router.get('/statistics', asyncHandler(getStatistics));

export default router;
