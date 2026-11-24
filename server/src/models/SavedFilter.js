import mongoose from 'mongoose';

// Defines a saved search query that belongs to one user.
const savedFilterSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    query: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

// Hides internal fields whenever a filter is converted to JSON.
savedFilterSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('SavedFilter', savedFilterSchema);



