import cron from 'node-cron';
import Application from '../models/Application.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import Opportunity from '../models/Opportunity.js';
import { sendDeadlineReminder, isEmailConfigured } from './emailService.js';

const reminderStatuses = ['Interested', 'Applied', 'Participating'];

function utcDayStart(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

async function getRelevantUsers(opportunityId) {
  const [applications, bookmarks] = await Promise.all([
    Application.find({ opportunity: opportunityId, status: { $in: reminderStatuses } }).populate('student', 'name email emailNotifications isActive'),
    Bookmark.find({ opportunity: opportunityId }).populate('student', 'name email emailNotifications isActive'),
  ]);
  const users = new Map();
  for (const record of [...applications, ...bookmarks]) {
    if (record.student?.isActive) users.set(String(record.student._id), record.student);
  }
  return [...users.values()];
}

async function createReminder(opportunity, user, daysRemaining) {
  const dedupeKey = `deadline:${opportunity.id}:${daysRemaining}:${user.id}`;
  let notification;
  try {
    notification = await Notification.create({
      user: user.id,
      title: 'Opportunity deadline coming up',
      message: `The deadline for "${opportunity.title}" is in ${daysRemaining} day${daysRemaining === 1 ? '' : 's'}.`,
      type: 'reminder',
      relatedOpportunity: opportunity.id,
      dedupeKey,
    });
  } catch (error) {
    if (error.code === 11000) return { created: false, emailSent: false };
    throw error;
  }

  if (user.emailNotifications && isEmailConfigured()) {
    try {
      await sendDeadlineReminder(user, opportunity, daysRemaining);
    } catch (error) {
      console.error(`Could not email deadline reminder for notification ${notification.id}:`, error.message);
    }
  }
  return { created: true, emailSent: Boolean(user.emailNotifications && isEmailConfigured()) };
}

export async function runDeadlineReminders(now = new Date()) {
  let created = 0;
  for (const daysRemaining of [2, 1]) {
    const deadlineDay = utcDayStart(now);
    deadlineDay.setUTCDate(deadlineDay.getUTCDate() + daysRemaining);
    const nextDay = new Date(deadlineDay);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);

    const opportunities = await Opportunity.find({
      verificationStatus: 'verified',
      registrationDeadline: { $gte: deadlineDay, $lt: nextDay },
    });
    for (const opportunity of opportunities) {
      const users = await getRelevantUsers(opportunity.id);
      for (const user of users) {
        const result = await createReminder(opportunity, user, daysRemaining);
        if (result.created) created += 1;
      }
    }
  }
  return { created };
}

export function startReminderScheduler() {
  const schedule = process.env.REMINDER_CRON || '0 8 * * *';
  if (!cron.validate(schedule)) throw new Error('REMINDER_CRON is not a valid cron expression.');
  if (!isEmailConfigured()) console.warn('Email is not configured; deadline reminders will be in-app only.');
  return cron.schedule(schedule, () => {
    runDeadlineReminders().catch((error) => console.error('Deadline reminder job failed:', error));
  }, { timezone: process.env.REMINDER_TIMEZONE || 'UTC' });
}
