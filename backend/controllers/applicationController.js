import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import Opportunity from '../models/Opportunity.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { serializeApplication } from '../utils/serializers.js';

const activeStatuses = ['Interested', 'Applied', 'Participating'];

export async function createApplication(req, res) {
  const opportunity = await Opportunity.findOne({ _id: req.body.opportunityId, verificationStatus: 'verified' });
  if (!opportunity) throw new ApiError(404, 'Verified opportunity not found.');
  if (opportunity.registrationDeadline < new Date()) throw new ApiError(400, 'The registration deadline has passed.');

  const status = req.body.status || 'Interested';
  if (!APPLICATION_STATUSES.includes(status)) throw new ApiError(400, 'Invalid application status.');
  const application = await Application.create({
    student: req.user.id,
    opportunity: opportunity.id,
    status,
    notes: req.body.notes || '',
    appliedAt: status === 'Interested' ? null : new Date(),
  });
  await application.populate('opportunity');
  return apiResponse(res, 201, 'Application created.', { application: serializeApplication(application) });
}

export async function listMyApplications(req, res) {
  const filter = { student: req.user.id };
  if (req.query.status) {
    if (!APPLICATION_STATUSES.includes(req.query.status)) throw new ApiError(400, 'Invalid application status.');
    filter.status = req.query.status;
  }
  const applications = await Application.find(filter).sort({ updatedAt: -1 }).populate('opportunity');
  return apiResponse(res, 200, 'Applications loaded.', { applications: applications.map(serializeApplication) });
}

export async function updateApplication(req, res) {
  const application = await Application.findOne({ _id: req.params.id, student: req.user.id });
  if (!application) throw new ApiError(404, 'Application not found.');

  if (Object.prototype.hasOwnProperty.call(req.body, 'status')) {
    if (!APPLICATION_STATUSES.includes(req.body.status)) throw new ApiError(400, 'Invalid application status.');
    application.status = req.body.status;
    application.completedAt = req.body.status === 'Completed' ? new Date() : null;
    if (req.body.status !== 'Interested' && !application.appliedAt) application.appliedAt = new Date();
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'notes')) application.notes = req.body.notes;
  await application.save();
  await application.populate('opportunity');
  return apiResponse(res, 200, 'Application updated.', { application: serializeApplication(application) });
}

export async function deleteApplication(req, res) {
  const result = await Application.findOneAndDelete({ _id: req.params.id, student: req.user.id });
  if (!result) throw new ApiError(404, 'Application not found.');
  return apiResponse(res, 200, 'Application removed.');
}

export function getReminderStatuses() {
  return activeStatuses;
}
