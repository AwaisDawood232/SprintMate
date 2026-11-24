import mongoose from 'mongoose';
import { SPRINT_STATUSES } from '../config/constants.js';

const { ObjectId } = mongoose.Schema.Types;

// One day of the burndown chart (ideal line and actual remaining points).
const burndownSchema = new mongoose.Schema(
  { date: String, ideal: Number, remaining: Number },
  { _id: false }
);

// Defines how a sprint is stored in MongoDB.
const sprintSchema = new mongoose.Schema(
  {
    project: { type: ObjectId, ref: 'Project', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    goal: { type: String, default: '', trim: true, maxlength: 300 },
    status: { type: String, enum: SPRINT_STATUSES, default: 'planned' },
    startDate: { type: Date },
    endDate: { type: Date },
    startedAt: { type: Date },
    completedAt: { type: Date },
    committedPoints: { type: Number, default: 0 }, // Story points when the sprint started
    completedPoints: { type: Number, default: 0 }, // Story points finished when the sprint ended
    burndown: [burndownSchema],                    // Saved when the sprint is completed
  },
  { timestamps: true }
);

// Hides internal fields whenever a sprint is converted to JSON.
sprintSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Sprint', sprintSchema);

