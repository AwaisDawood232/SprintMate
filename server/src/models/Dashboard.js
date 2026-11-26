import mongoose from 'mongoose';
import { WIDGET_TYPES } from '../config/constants.js';

const { ObjectId } = mongoose.Schema.Types;

// Defines one widget placed on a dashboard (its type and the project or filter it shows).
const widgetSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, maxlength: 40 },
    type: { type: String, enum: WIDGET_TYPES, required: true },
    config: {
      projectId: { type: ObjectId, ref: 'Project' },
      filterId: { type: ObjectId, ref: 'SavedFilter' },
    },
  },
  { _id: false }
);

// Defines how a personal dashboard is stored in MongoDB.
const dashboardSchema = new mongoose.Schema(
  {
    owner: { type: ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    isDefault: { type: Boolean, default: false }, // The starter dashboard created automatically
    widgets: [widgetSchema],
  },
  { timestamps: true }
);

// Guarantees one starter dashboard per user even when two requests arrive at the same time.
dashboardSchema.index({ owner: 1 }, { unique: true, partialFilterExpression: { isDefault: true } });

// Hides internal fields whenever a dashboard is converted to JSON.
dashboardSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Dashboard', dashboardSchema);