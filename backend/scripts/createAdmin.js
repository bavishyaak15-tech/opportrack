import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';

async function createFirstAdmin() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!email || !password) throw new Error('Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD in backend/.env for this one-time command.');
  if (password.length < 12) throw new Error('Bootstrap administrator password must contain at least 12 characters.');

  await connectDB();
  if (await User.exists({ role: 'admin', isActive: true })) {
    throw new Error('An active administrator already exists. Use the protected admin role API instead.');
  }

  const existingUser = await User.findOne({ email }).select('+passwordHash');
  if (existingUser) {
    if (!(await existingUser.comparePassword(password))) {
      throw new Error('The existing account password does not match BOOTSTRAP_ADMIN_PASSWORD.');
    }
    existingUser.role = 'admin';
    await existingUser.save();
    console.log(`Promoted verified account ${email} to the initial administrator.`);
  } else {
    const user = await User.create({ name: 'OpporTrack Administrator', email, passwordHash: password, role: 'admin' });
    console.log(`Created initial administrator ${user.email}.`);
  }
}

try {
  await createFirstAdmin();
} catch (error) {
  console.error(`Could not create initial administrator: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await disconnectDB();
}
