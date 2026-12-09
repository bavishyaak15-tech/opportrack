import Notification from '../models/Notification.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';

export async function listNotifications(req, res) {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 30, 1), 100);
  const [notifications, total, unread] = await Promise.all([
    Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('relatedOpportunity', 'title category'),
    Notification.countDocuments({ user: req.user.id }),
    Notification.countDocuments({ user: req.user.id, read: false }),
  ]);
  return apiResponse(res, 200, 'Notifications loaded.', { notifications, unread, pagination: { page, limit, total } });
}

export async function markNotificationRead(req, res) {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: { read: true } },
    { new: true },
  );
  if (!notification) throw new ApiError(404, 'Notification not found.');
  return apiResponse(res, 200, 'Notification marked as read.', { notification });
}
