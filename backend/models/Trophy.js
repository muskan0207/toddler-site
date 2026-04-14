import mongoose from 'mongoose';

const trophySchema = new mongoose.Schema({
  clerkId: {
    type: String,
    required: true,
    index: true
  },
  trophyId: {
    type: String,
    required: true, // e.g., 'math_genius', 'memory_master'
  },
  name: {
    type: String,
    required: true, 
  },
  description: {
    type: String
  },
  iconUrl: {
    type: String, // Can store emoji or image URL
  }
}, {
  timestamps: true // createdAt serves as "earnedAt" timestamp
});

// Ensure a user can only earn a specific trophy once
trophySchema.index({ clerkId: 1, trophyId: 1 }, { unique: true });

export default mongoose.model('Trophy', trophySchema);
