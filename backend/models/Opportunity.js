import mongoose from 'mongoose';

export const OPPORTUNITY_CATEGORIES = [
  'Hackathons',
  'Internships',
  'Paper Presentations',
  'Workshops',
  'Online Courses',
  'Webinars',
  'Competitions',
  'Other Opportunities',
];

const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, required: true, trim: true, maxlength: 10000 },
  category: { type: String, enum: OPPORTUNITY_CATEGORIES, required: true },
  organizer: { type: String, required: true, trim: true, maxlength: 180 },
  registrationDeadline: { type: Date, required: true },
  eventDate: { type: Date, default: null },
  eligibility: { type: String, trim: true, maxlength: 3000, default: '' },
  requiredSkills: { type: [String], default: [] },
  teamSize: { type: Number, min: 1, max: 1000, default: null },
  prizeOrStipend: { type: String, trim: true, maxlength: 300, default: '' },
  participationFee: { type: String, trim: true, maxlength: 200, default: '' },
  location: { type: String, trim: true, maxlength: 200, default: '' },
  registrationUrl: { type: String, trim: true, maxlength: 2048, default: '' },
  sourceAnnouncement: { type: String, trim: true, maxlength: 10000, default: '' },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending', index: true },
  rejectionReason: { type: String, trim: true, maxlength: 1000, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  verifiedAt: { type: Date, default: null },
}, { timestamps: true });

opportunitySchema.index({ title: 'text', description: 'text', organizer: 'text', requiredSkills: 'text' });
opportunitySchema.index({ category: 1, registrationDeadline: 1, verificationStatus: 1 });
opportunitySchema.virtual('type').get(function type() { return this.category; });
opportunitySchema.virtual('company').get(function company() { return this.organizer; });
opportunitySchema.virtual('deadline').get(function deadline() { return this.registrationDeadline; });
opportunitySchema.virtual('stipend').get(function stipend() { return this.prizeOrStipend; });
opportunitySchema.virtual('tags').get(function tags() { return this.requiredSkills; });
opportunitySchema.set('toJSON', {
  virtuals: true,
  transform(_document, result) {
    result.id = String(result._id);
    delete result.__v;
    return result;
  },
});

const Opportunity = mongoose.model('Opportunity', opportunitySchema);
export default Opportunity;
