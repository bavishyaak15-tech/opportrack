import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import Opportunity, { OPPORTUNITY_CATEGORIES } from '../models/Opportunity.js';
import User from '../models/User.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { serializeOpportunity } from '../utils/serializers.js';

export async function getDashboard(req, res) {
  const [totalUsers, students, faculty, admins, totalOpportunities, pendingOpportunities, verifiedOpportunities, totalApplications, applicationGroups, categoryGroups] = await Promise.all([
    User.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'student', isActive: true }),
    User.countDocuments({ role: 'faculty', isActive: true }),
    User.countDocuments({ role: 'admin', isActive: true }),
    Opportunity.countDocuments(),
    Opportunity.countDocuments({ verificationStatus: 'pending' }),
    Opportunity.countDocuments({ verificationStatus: 'verified' }),
    Application.countDocuments(),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Opportunity.aggregate([{ $match: { verificationStatus: 'verified' } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const applicationsByStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  for (const group of applicationGroups) applicationsByStatus[group._id] = group.count;
  const categoryCounts = Object.fromEntries(OPPORTUNITY_CATEGORIES.map((category) => [category, 0]));
  for (const group of categoryGroups) categoryCounts[group._id] = group.count;
  return apiResponse(res, 200, 'Admin dashboard loaded.', {
    users: { total: totalUsers, students, faculty, admins },
    opportunities: { total: totalOpportunities, pending: pendingOpportunities, verified: verifiedOpportunities },
    applications: { total: totalApplications, byStatus: applicationsByStatus },
    categories: categoryCounts,
  });
}

export async function listUsers(req, res) {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 25, 1), 100);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const search = String(req.query.search || '').trim();
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ name: new RegExp(escaped, 'i') }, { email: new RegExp(escaped, 'i') }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  return apiResponse(res, 200, 'Users loaded.', { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function updateUserRole(req, res) {
  const { role } = req.body;
  if (req.user.id === req.params.id) throw new ApiError(400, 'You cannot change your own administrator role.');
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (user.role === 'admin' && role !== 'admin') {
    const otherAdmins = await User.countDocuments({ role: 'admin', isActive: true, _id: { $ne: user._id } });
    if (!otherAdmins) throw new ApiError(400, 'The last administrator cannot be demoted.');
  }
  user.role = role;
  await user.save();
  return apiResponse(res, 200, 'User role updated.', { user: user.toJSON() });
}

export async function listPendingOpportunities(req, res) {
  const opportunities = await Opportunity.find({ verificationStatus: 'pending' })
    .sort({ createdAt: 1 }).populate('createdBy', 'name email role');
  return apiResponse(res, 200, 'Pending opportunities loaded.', { opportunities: opportunities.map(serializeOpportunity) });
}

export async function approveOpportunity(req, res) {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) throw new ApiError(404, 'Opportunity not found.');
  opportunity.verificationStatus = 'verified';
  opportunity.rejectionReason = '';
  opportunity.verifiedBy = req.user.id;
  opportunity.verifiedAt = new Date();
  await opportunity.save();
  return apiResponse(res, 200, 'Opportunity approved.', { opportunity: serializeOpportunity(opportunity) });
}

export async function rejectOpportunity(req, res) {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) throw new ApiError(404, 'Opportunity not found.');
  opportunity.verificationStatus = 'rejected';
  opportunity.rejectionReason = req.body.reason || '';
  opportunity.verifiedBy = req.user.id;
  opportunity.verifiedAt = new Date();
  await opportunity.save();
  return apiResponse(res, 200, 'Opportunity rejected.', { opportunity: serializeOpportunity(opportunity) });
}

export async function deleteAdminOpportunity(req, res) {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) throw new ApiError(404, 'Opportunity not found.');
  await Promise.all([
    opportunity.deleteOne(),
    Application.deleteMany({ opportunity: opportunity._id }),
    Bookmark.deleteMany({ opportunity: opportunity._id }),
    Notification.deleteMany({ relatedOpportunity: opportunity._id }),
  ]);
  return apiResponse(res, 200, 'Opportunity deleted.');
}

export async function getStatistics(req, res) {
  const [users, opportunities, applications] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Opportunity.aggregate([{ $group: { _id: { category: '$category', status: '$verificationStatus' }, count: { $sum: 1 } } }]),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  return apiResponse(res, 200, 'Admin statistics loaded.', { users, opportunities, applications });
}
