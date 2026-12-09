import mongoose from 'mongoose';
import Opportunity, { OPPORTUNITY_CATEGORIES } from '../models/Opportunity.js';
import Application from '../models/Application.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { serializeOpportunity } from '../utils/serializers.js';

const editableFields = [
  'title', 'description', 'category', 'organizer', 'registrationDeadline', 'eventDate',
  'eligibility', 'requiredSkills', 'teamSize', 'prizeOrStipend', 'participationFee',
  'location', 'registrationUrl', 'sourceAnnouncement',
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function opportunityInput(body) {
  const input = {};
  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) input[field] = body[field];
  }
  return input;
}

function isAdmin(user) {
  return user.role === 'admin';
}

export async function listOpportunities(req, res) {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 24, 1), 100);
  const filter = { verificationStatus: 'verified' };
  const category = req.query.category || req.query.type;
  if (category && OPPORTUNITY_CATEGORIES.includes(category)) filter.category = category;
  else if (category) throw new ApiError(400, 'Unknown opportunity category.');

  const search = String(req.query.search || req.query.q || '').trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { organizer: regex },
      { requiredSkills: regex },
      { category: regex },
    ];
  }

  const dateFilter = String(req.query.status || '').toLowerCase();
  const now = new Date();
  if (dateFilter && !['upcoming', 'expired'].includes(dateFilter)) {
    throw new ApiError(400, 'Status filter must be upcoming or expired.');
  }
  if (dateFilter === 'upcoming') filter.registrationDeadline = { $gte: now };
  if (dateFilter === 'expired') filter.registrationDeadline = { $lt: now };
  const sort = req.query.sort === 'title' ? { title: 1 } : req.query.sort === 'newest' ? { createdAt: -1 } : { registrationDeadline: 1 };
  const [opportunities, total] = await Promise.all([
    Opportunity.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate('createdBy', 'name role'),
    Opportunity.countDocuments(filter),
  ]);
  return apiResponse(res, 200, 'Opportunities loaded.', {
    opportunities: opportunities.map(serializeOpportunity),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function getOpportunity(req, res) {
  const opportunity = await Opportunity.findOne({ _id: req.params.id, verificationStatus: 'verified' }).populate('createdBy', 'name role');
  if (!opportunity) throw new ApiError(404, 'Opportunity not found.');
  return apiResponse(res, 200, 'Opportunity loaded.', { opportunity: serializeOpportunity(opportunity) });
}

export async function createOpportunity(req, res) {
  const data = opportunityInput(req.body);
  const opportunity = await Opportunity.create({
    ...data,
    requiredSkills: data.requiredSkills || [],
    createdBy: req.user.id,
    verificationStatus: 'pending',
  });
  return apiResponse(res, 201, 'Opportunity submitted for review.', { opportunity: serializeOpportunity(opportunity) });
}

export async function updateOpportunity(req, res) {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) throw new ApiError(404, 'Opportunity not found.');
  if (!isAdmin(req.user) && String(opportunity.createdBy) !== String(req.user.id)) {
    throw new ApiError(403, 'You can only edit opportunities you created.');
  }
  if (!isAdmin(req.user) && opportunity.verificationStatus === 'verified') {
    throw new ApiError(403, 'Verified opportunities can only be edited by an administrator.');
  }
  Object.assign(opportunity, opportunityInput(req.body));
  if (opportunity.isModified() && opportunity.verificationStatus !== 'rejected' && !isAdmin(req.user)) {
    opportunity.verificationStatus = 'pending';
    opportunity.verifiedBy = null;
    opportunity.verifiedAt = null;
  }
  await opportunity.save();
  return apiResponse(res, 200, 'Opportunity updated.', { opportunity: serializeOpportunity(opportunity) });
}

export async function deleteOpportunity(req, res) {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) throw new ApiError(404, 'Opportunity not found.');
  if (!isAdmin(req.user) && (String(opportunity.createdBy) !== String(req.user.id) || opportunity.verificationStatus === 'verified')) {
    throw new ApiError(403, 'You can only remove your own unverified opportunities.');
  }
  await Promise.all([
    opportunity.deleteOne(),
    Application.deleteMany({ opportunity: opportunity._id }),
    Bookmark.deleteMany({ opportunity: opportunity._id }),
    Notification.deleteMany({ relatedOpportunity: opportunity._id }),
  ]);
  return apiResponse(res, 200, 'Opportunity deleted.');
}

export function isValidOpportunityId(id) {
  return mongoose.isValidObjectId(id);
}
