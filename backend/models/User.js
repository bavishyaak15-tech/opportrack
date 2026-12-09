import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'faculty', 'admin'], default: 'student', required: true },
  college: { type: String, trim: true, maxlength: 160, default: '' },
  major: { type: String, trim: true, maxlength: 120, default: '' },
  academicYear: { type: Number, min: 1, max: 10, default: null },
  interests: { type: [String], default: [] },
  skills: { type: [String], default: [] },
  emailNotifications: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('passwordHash')) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.set('toJSON', {
  transform(_document, result) {
    delete result.passwordHash;
    delete result.__v;
    return result;
  },
});

const User = mongoose.model('User', userSchema);
export default User;
