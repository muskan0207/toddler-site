import { clerkClient } from '@clerk/express';
import User from '../models/User.js';
import Progress from '../models/Progress.js';
import Trophy from '../models/Trophy.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

/**
 * Get the currently authenticated user's profile from MongoDB
 */
export const getMe = catchAsync(async (req, res, next) => {
  const clerkId = req.auth?.userId;
  if (!clerkId) return next(new AppError('Unauthorized', 401));

  const user = await User.findOne({ clerkId });
  if (!user) return next(new AppError('User profile not found in database', 404));

  res.status(200).json({
    success: true,
    data: user
  });
});

/**
 * Permanently delete the user's account and all associated data
 */
export const deleteAccount = catchAsync(async (req, res, next) => {
  const clerkId = req.auth?.userId;
  if (!clerkId) return next(new AppError('Unauthorized', 401));

  logger.warn(`🛑 ATTENTION: Account deletion initiated for user ${clerkId}`);

  // 1. Delete all user-specific data from MongoDB
  await Promise.all([
    Progress.deleteMany({ clerkId }),
    Trophy.deleteMany({ clerkId }),
    User.deleteOne({ clerkId })
  ]);

  logger.info(`✅ Successfully deleted all MongoDB data for user ${clerkId}`);

  // 2. Delete user from Clerk (This will also invalidate their session)
  try {
    await clerkClient.users.deleteUser(clerkId);
    logger.info(`✅ Successfully deleted user ${clerkId} from Clerk`);
  } catch (error) {
    // If Clerk deletion fails, we log it but the user's local data is already gone
    logger.error(`Failed to delete user ${clerkId} from Clerk:`, error.message);
    return next(new AppError('Account partially deleted (MongoDB only). Please contact support.', 500));
  }

  res.status(200).json({
    success: true,
    message: 'Account and all data deleted permanently.'
  });
});
