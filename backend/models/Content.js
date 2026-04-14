import mongoose from 'mongoose';

const contentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    index: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['games', 'videos', 'articles', 'quizzes', 'activities']
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard']
  },
  ageGroup: {
    type: String,
    required: true,
    enum: ['3-5', '6-8', '9-12', '13+']
  },
  tags: [{
    type: String,
    index: true
  }],
  imageUrl: String,
  contentUrl: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Text search index
contentSchema.index({ 
  title: 'text', 
  description: 'text', 
  tags: 'text' 
});

export default mongoose.model('Content', contentSchema);