import Trophy from '../models/Trophy.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

// Award a trophy/badge
export const awardTrophy = catchAsync(async (req, res, next) => {
  const { trophyId, name, description, iconUrl } = req.body;
  const clerkId = req.auth?.userId;

  if (!clerkId) {
    return next(new AppError('Unauthorized', 401));
  }

  if (!trophyId || !name) {
    return next(new AppError('trophyId and name are required', 400));
  }

  try {
    const newTrophy = await Trophy.create({
      clerkId,
      trophyId,
      name,
      description,
      iconUrl
    });

    logger.info(`Trophy "${name}" awarded to user ${clerkId}`);

    res.status(201).json({
      success: true,
      data: newTrophy,
      message: 'Trophy awarded successfully!'
    });
  } catch (error) {
    // 11000 is Mongo's duplicate key error
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: 'Trophy already unlocked',
        alreadyEarned: true
      });
    }
    // Pass other errors to global handler
    next(error);
  }
});

// Retrieve all trophies for a user
export const getUserTrophies = catchAsync(async (req, res, next) => {
  const clerkId = req.auth?.userId;
  if (!clerkId) {
    return next(new AppError('Unauthorized', 401));
  }

  const trophies = await Trophy.find({ clerkId }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: trophies
  });
});
