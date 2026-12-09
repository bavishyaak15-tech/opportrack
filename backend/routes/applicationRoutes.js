import { Router } from 'express';
import { body, param } from 'express-validator';
import { createApplication, deleteApplication, listMyApplications, updateApplication } from '../controllers/applicationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { asyncHandler, validate } from '../middleware/validationMiddleware.js';
import { APPLICATION_STATUSES } from '../models/Application.js';

const router = Router();
const idValidator = param('id').isMongoId().withMessage('Application ID is invalid.');

router.use(requireAuth);
router.post('/', allowRoles('student'), validate([
  body('opportunityId').isMongoId().withMessage('Opportunity ID is invalid.'),
  body('status').optional().isIn(APPLICATION_STATUSES).withMessage('Application status is invalid.'),
  body('notes').optional().isString().isLength({ max: 5000 }),
]), asyncHandler(createApplication));
router.get('/my', asyncHandler(listMyApplications));
router.get('/', asyncHandler(listMyApplications));
router.put('/:id', allowRoles('student'), validate([
  idValidator,
  body('status').optional().isIn(APPLICATION_STATUSES).withMessage('Application status is invalid.'),
  body('notes').optional().isString().isLength({ max: 5000 }),
  body().custom((value) => Object.keys(value || {}).some((key) => ['status', 'notes'].includes(key))).withMessage('Provide a status or notes update.'),
]), asyncHandler(updateApplication));
router.delete('/:id', allowRoles('student'), validate([idValidator]), asyncHandler(deleteApplication));

export default router;
