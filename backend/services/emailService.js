import nodemailer from 'nodemailer';

let transporter;

export function isEmailConfigured() {
  return Boolean(process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.EMAIL_FROM);
}

function getTransporter() {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    const port = Number(process.env.EMAIL_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return transporter;
}

export async function sendDeadlineReminder(user, opportunity, daysRemaining) {
  const mailer = getTransporter();
  if (!mailer) return { sent: false, reason: 'Email is not configured.' };
  await mailer.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: `OpporTrack deadline reminder - ${daysRemaining} day${daysRemaining === 1 ? '' : 's'} remaining`,
    text: [
      `Hello ${user.name},`,
      '',
      `The registration deadline for "${opportunity.title}" is in ${daysRemaining} day${daysRemaining === 1 ? '' : 's'}.`,
      `Organizer: ${opportunity.organizer}`,
      `Deadline: ${new Date(opportunity.registrationDeadline).toLocaleDateString()}`,
      '',
      'Sign in to OpporTrack to review this opportunity.',
    ].join('\n'),
  });
  return { sent: true };
}
