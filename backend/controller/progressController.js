import Progress from '../models/Progress.js';

// Save new game/quiz progress
export const saveProgress = async (req, res) => {
  try {
    const { activityType, score, accuracy, timeSpent, metadata } = req.body;
    
    // Using Clerk's req.auth which should be populated by requireAuth middleware
    const clerkId = req.auth?.userId; 
    
    if (!clerkId) {
      return res.status(401).json({ success: false, message: 'Unauthorized: No clerk user ID found' });
    }

    if (!activityType || score === undefined) {
       return res.status(400).json({ success: false, message: 'activityType and score are required' });
    }

    const newProgress = new Progress({
      clerkId,
      activityType,
      score,
      accuracy,
      timeSpent,
      metadata
    });

    await newProgress.save();

    res.status(201).json({
      success: true,
      data: newProgress,
      message: 'Progress saved successfully'
    });
  } catch (error) {
    console.error('Save progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save progress'
    });
  }
};

// Retrieve progress history
export const getProgressHistory = async (req, res) => {
  try {
    const clerkId = req.auth?.userId;
    const { activityType, limit = 20 } = req.query;
    
    if (!clerkId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const filter = { clerkId };
    if (activityType) {
       filter.activityType = activityType;
    }

    const history = await Progress.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: history
    });

  } catch (error) {
    console.error('Get progress history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve progress history'
    });
  }
};

// Retrieve aggregated stats for parental dashboard
export const getProgressStats = async (req, res) => {
  try {
     const clerkId = req.auth?.userId;
     if (!clerkId) return res.status(401).json({ success: false, message: 'Unauthorized' });

     // Basic aggregation: total score, games played, average accuracy
     const stats = await Progress.aggregate([
       { $match: { clerkId: clerkId } },
       {
         $group: {
           _id: "$activityType",
           totalPlays: { $sum: 1 },
           highestScore: { $max: "$score" },
           averageScore: { $avg: "$score" },
           averageAccuracy: { $avg: "$accuracy" },
           totalTimeSpent: { $sum: "$timeSpent" }
         }
       }
     ]);

     res.status(200).json({
       success: true,
       data: stats
     });
  } catch(error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate stats' });
  }
};
