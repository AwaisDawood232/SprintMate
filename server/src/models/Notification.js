import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

// Defines how a notification is stored in MongoDB.
const notificationSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true }, // Who receives it
    actor: { type: ObjectId, ref: 'User' },                // Who caused it
    type: { type: String, enum: ['assigned', 'comment', 'status', 'member_added'], required: true },
    issue: { type: ObjectId, ref: 'Issue' },
    project: { type: ObjectId, ref: 'Project' },
    message: { type: String, required: true, maxlength: 300 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 }); // Auto-delete after 30 days

// Hides internal fields whenever a notification is converted to JSON.
notificationSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Notification', notificationSchema);

