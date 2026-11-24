import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

// Defines one team member inside a project (the user and their role there).
const memberSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['admin', 'member', 'viewer'], default: 'member' },
  },
  { _id: false }
);

// Defines how a project is stored in MongoDB.
const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    key: { type: String, required: true, unique: true, uppercase: true, trim: true, match: /^[A-Z][A-Z0-9]{1,9}$/ },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    lead: { type: ObjectId, ref: 'User' },
    createdBy: { type: ObjectId, ref: 'User', required: true },
    members: [memberSchema],
    starredBy: [{ type: ObjectId, ref: 'User' }],
    issueCounter: { type: Number, default: 0 }, // Used in Phase 3 to number issues like SPR-1
    sprintCounter: { type: Number, default: 0 }, // Used to name sprints like SPR Sprint 1
  },
  { timestamps: true }
);

projectSchema.index({ 'members.user': 1 });

// Hides internal fields whenever a project is converted to JSON.
projectSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Project', projectSchema);
