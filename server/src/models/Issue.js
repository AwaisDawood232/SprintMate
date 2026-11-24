import mongoose from 'mongoose';
import { ISSUE_TYPES, ISSUE_STATUSES, ISSUE_PRIORITIES } from '../config/constants.js';

const { ObjectId } = mongoose.Schema.Types;

// Defines one comment written on an issue.
const commentSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true, maxlength: 5000 },
  },
  { timestamps: true }
);

// Defines one entry of the change history (who changed which field, from what to what).
const historySchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true },
    field: { type: String, required: true },
    from: { type: String, default: '' },
    to: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

// Defines how an issue is stored in MongoDB.
const issueSchema = new mongoose.Schema(
  {
    project: { type: ObjectId, ref: 'Project', required: true, index: true },
    number: { type: Number, required: true },
    key: { type: String, required: true }, // Example: MA-12
    type: { type: String, enum: ISSUE_TYPES, default: 'task' },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '', maxlength: 10000 },
    status: { type: String, enum: ISSUE_STATUSES, default: 'todo' },
    priority: { type: String, enum: ISSUE_PRIORITIES, default: 'medium' },
    assignee: { type: ObjectId, ref: 'User' },
    reporter: { type: ObjectId, ref: 'User', required: true },
    labels: [{ type: String, trim: true, maxlength: 30 }],
    storyPoints: { type: Number, min: 0, max: 1000 },
    startDate: { type: Date },
    dueDate: { type: Date },
    parent: { type: ObjectId, ref: 'Issue' }, // Epic for stories/tasks/bugs, or the parent of a subtask
    comments: [commentSchema],
    history: [historySchema],
    sprint: { type: ObjectId, ref: 'Sprint', index: true }, // Empty means the issue is in the backlog
  },
  { timestamps: true }
);

issueSchema.index({ project: 1, number: 1 }, { unique: true });
issueSchema.index({ assignee: 1 });
issueSchema.index({ parent: 1 });


// Hides internal fields whenever an issue is converted to JSON.
issueSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Issue', issueSchema);

