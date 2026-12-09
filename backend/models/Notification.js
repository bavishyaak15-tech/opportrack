import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  message: { type: String, required: true, trim: true, maxlength: 1500 },
  type: { type: String, enum: ['info', 'success', 'reminder', 'warning'], default: 'info' },
  relatedOpportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', default: null },
  read: { type: Boolean, default: false },
  dedupeKey: { type: String, default: undefined },
}, { timestamps: true });

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ dedupeKey: 1 }, { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
