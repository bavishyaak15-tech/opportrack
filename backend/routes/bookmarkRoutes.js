import { Router } from 'express';
import { param } from 'express-validator';
import { addBookmark, listBookmarks, removeBookmark } from '../controllers/bookmarkController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { asyncHandler, validate } from '../middleware/validationMiddleware.js';

const router = Router();
router.use(requireAuth, allowRoles('student'));
router.get('/', asyncHandler(listBookmarks));
router.post('/:opportunityId', validate([param('opportunityId').isMongoId()]), asyncHandler(addBookmark));
router.delete('/:opportunityId', validate([param('opportunityId').isMongoId()]), asyncHandler(removeBookmark));

export default router;
