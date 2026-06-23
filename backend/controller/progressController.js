import Progress from '../models/Progress.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

// Save new game/quiz progress
export const saveProgress = catchAsync(async (req, res, next) => {
  const { activityType, score, accuracy, timeSpent, metadata } = req.body;
  const clerkId = req.auth?.userId;

  if (!clerkId) {
    return next(new AppError('Unauthorized: No clerk user ID found', 401));
  }

  if (!activityType || score === undefined) {
    return next(new AppError('activityType and score are required', 400));
  }

  const newProgress = await Progress.create({
    clerkId,
    activityType,
    score,
    accuracy,
    timeSpent,
    metadata
  });

  logger.info(`Progress saved for user ${clerkId}: ${activityType}`);

  res.status(201).json({
    success: true,
    data: newProgress,
    message: 'Progress saved successfully'
  });
});

// Retrieve progress history
export const getProgressHistory = catchAsync(async (req, res, next) => {
  const clerkId = req.auth?.userId;
  const { activityType, limit = 20 } = req.query;

  if (!clerkId) {
    return next(new AppError('Unauthorized', 401));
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
});

// Retrieve aggregated stats for parental dashboard
export const getProgressStats = catchAsync(async (req, res, next) => {
  const clerkId = req.auth?.userId;
  if (!clerkId) return next(new AppError('Unauthorized', 401));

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
});
