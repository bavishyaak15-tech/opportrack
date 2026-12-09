import { Router } from 'express';
import { body, param } from 'express-validator';
import { createOpportunity, deleteOpportunity, getOpportunity, listOpportunities, updateOpportunity } from '../controllers/opportunityController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { asyncHandler, validate } from '../middleware/validationMiddleware.js';
import { OPPORTUNITY_CATEGORIES } from '../models/Opportunity.js';

const router = Router();
const idValidator = param('id').isMongoId().withMessage('Opportunity ID is invalid.');
const optionalDate = (field) => body(field).optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage(`${field} must be a valid date.`).toDate();
const optionalString = (field, max) => body(field).optional({ nullable: true }).isString().isLength({ max }).withMessage(`${field} must be at most ${max} characters.`);
const optionalStringList = body('requiredSkills').optional().isArray({ max: 30 }).withMessage('Required skills must be a list of up to 30 items.');
const skillItems = body('requiredSkills.*').optional().isString().trim().isLength({ max: 80 });

const createValidation = [
  body('title').trim().isLength({ min: 3, max: 180 }).withMessage('Title must be between 3 and 180 characters.'),
  body('description').trim().isLength({ min: 10, max: 10000 }).withMessage('Description must be between 10 and 10,000 characters.'),
  body('category').isIn(OPPORTUNITY_CATEGORIES).withMessage('Choose a supported opportunity category.'),
  body('organizer').trim().isLength({ min: 2, max: 180 }).withMessage('Organizer must be between 2 and 180 characters.'),
  body('registrationDeadline').isISO8601().withMessage('Registration deadline must be a valid date.').toDate(),
  optionalDate('eventDate'),
  optionalString('eligibility', 3000),
  optionalStringList,
  skillItems,
  body('teamSize').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1, max: 1000 }).toInt(),
  optionalString('prizeOrStipend', 300),
  optionalString('participationFee', 200),
  optionalString('location', 200),
  body('registrationUrl').optional({ nullable: true, checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Registration URL must use HTTP or HTTPS.'),
  optionalString('sourceAnnouncement', 10000),
];

const updateValidation = [
  body('title').optional().trim().isLength({ min: 3, max: 180 }),
  body('description').optional().trim().isLength({ min: 10, max: 10000 }),
  body('category').optional().isIn(OPPORTUNITY_CATEGORIES),
  body('organizer').optional().trim().isLength({ min: 2, max: 180 }),
  body('registrationDeadline').optional().isISO8601().toDate(),
  optionalDate('eventDate'),
  optionalString('eligibility', 3000),
  optionalStringList,
  skillItems,
  body('teamSize').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1, max: 1000 }).toInt(),
  optionalString('prizeOrStipend', 300),
  optionalString('participationFee', 200),
  optionalString('location', 200),
  body('registrationUrl').optional({ nullable: true, checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  optionalString('sourceAnnouncement', 10000),
  body().custom((value) => Object.keys(value || {}).length > 0).withMessage('Provide at least one opportunity field to update.'),
];

router.get('/', asyncHandler(listOpportunities));
router.get('/:id', validate([idValidator]), asyncHandler(getOpportunity));
router.post('/', requireAuth, allowRoles('faculty', 'admin'), validate(createValidation), asyncHandler(createOpportunity));
router.put('/:id', requireAuth, allowRoles('faculty', 'admin'), validate([idValidator, ...updateValidation]), asyncHandler(updateOpportunity));
router.delete('/:id', requireAuth, allowRoles('faculty', 'admin'), validate([idValidator]), asyncHandler(deleteOpportunity));

export default router;
