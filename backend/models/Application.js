import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['Interested', 'Applied', 'Participating', 'Completed', 'Rejected'];

const applicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true, index: true },
  status: { type: String, enum: APPLICATION_STATUSES, default: 'Interested', required: true },
  notes: { type: String, trim: true, maxlength: 5000, default: '' },
  appliedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
}, { timestamps: true });

applicationSchema.index({ student: 1, opportunity: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
