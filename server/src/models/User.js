import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Defines how a user is stored in MongoDB.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, minlength: 8, select: false }, // Empty for Google-only accounts
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    isVerified: { type: Boolean, default: false },
    avatarColor: { type: String, default: '#2563eb' },
    jobTitle: { type: String, default: '', trim: true, maxlength: 80 },
    emailNotifications: { type: Boolean, default: true }, // Send emails for assignments and comments
    verifyCodeHash: { type: String, select: false },
    verifyCodeExpires: { type: Date, select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// Hashes the password before saving whenever it has been changed.
userSchema.pre('save', async function () {
  if (!this.password || !this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compares a plain password with the stored hashed password.
userSchema.methods.matchPassword = function (plainPassword) {
  if (!this.password) return false;
  return bcrypt.compare(plainPassword, this.password);
};

// Removes sensitive fields whenever a user is converted to JSON.
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    ['password', '__v', 'verifyCodeHash', 'verifyCodeExpires', 'resetTokenHash', 'resetTokenExpires'].forEach((f) => delete ret[f]);
    return ret;
  },
});

export default mongoose.model('User', userSchema);

