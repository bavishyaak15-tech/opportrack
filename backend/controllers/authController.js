import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { generateToken } from '../utils/generateToken.js';

function asList(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === 'string') return value.split(',').map((item) => item.trim()).filter(Boolean);
  return [];
}

function authPayload(user) {
  return { token: generateToken(user.id), user: user.toJSON() };
}

export async function register(req, res) {
  const { name, email, password, college, major, academicYear, interests, skills } = req.body;
  const normalizedEmail = email.toLowerCase();
  if (await User.exists({ email: normalizedEmail })) throw new ApiError(409, 'An account with this email already exists.');

  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash: password,
    college,
    major,
    academicYear: academicYear || undefined,
    interests: asList(interests),
    skills: asList(skills),
    role: 'student',
  });
  return apiResponse(res, 201, 'Account created successfully.', authPayload(user));
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Email or password is incorrect.');
  }
  user.passwordHash = undefined;
  return apiResponse(res, 200, 'Signed in successfully.', authPayload(user));
}

export async function getProfile(req, res) {
  return apiResponse(res, 200, 'Profile loaded.', { user: req.user.toJSON() });
}

export async function updateProfile(req, res) {
  const editable = ['name', 'email', 'college', 'major', 'academicYear', 'interests', 'skills', 'emailNotifications'];
  for (const field of editable) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      if (field === 'email') {
        const email = req.body.email.toLowerCase();
        const exists = await User.exists({ email, _id: { $ne: req.user._id } });
        if (exists) throw new ApiError(409, 'An account with this email already exists.');
        req.user.email = email;
      } else if (field === 'interests' || field === 'skills') {
        req.user[field] = asList(req.body[field]);
      } else {
        req.user[field] = req.body[field];
      }
    }
  }
  await req.user.save();
  return apiResponse(res, 200, 'Profile updated.', { user: req.user.toJSON() });
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user.id).select('+passwordHash');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect.');
  }
  if (await bcrypt.compare(req.body.newPassword, user.passwordHash)) {
    throw new ApiError(400, 'Choose a new password that differs from your current password.');
  }
  user.passwordHash = req.body.newPassword;
  await user.save();
  return apiResponse(res, 200, 'Password changed successfully.');
}

export async function logout(req, res) {
  return apiResponse(res, 200, 'Signed out. Remove the token from the client.');
}
