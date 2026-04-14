import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema({
  clerkId: {
    type: String,
    required: true,
    index: true
  },
  activityType: {
    type: String,
    required: true,
    enum: ['quiz', 'memory_match', 'math_balloons', 'other'] // Expand as needed
  },
  score: {
    type: Number,
    required: true,
    default: 0
  },
  accuracy: {
    type: Number, // Percentage 0-100
    min: 0,
    max: 100
  },
  timeSpent: {
    type: Number, // In seconds
    default: 0
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed, // For game-specific flexible data (e.g., levels reached, specific questions missed)
    default: {}
  }
}, {
  timestamps: true
});

// Compound index for querying user's specific game progress over time efficiently
progressSchema.index({ clerkId: 1, activityType: 1, createdAt: -1 });

export default mongoose.model('Progress', progressSchema);
