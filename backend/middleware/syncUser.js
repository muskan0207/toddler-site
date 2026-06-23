import { clerkClient } from '@clerk/express';
import User from '../models/User.js';
import catchAsync from '../utils/catchAsync.js';
import logger from '../utils/logger.js';

/**
 * Middleware to ensure the Clerk user is synchronized with our local MongoDB.
 * Useful for local development where webhooks may not be reachable.
 */
const syncUser = catchAsync(async (req, res, next) => {
  const clerkId = req.auth?.userId;

  // If user is not logged in, skip sync
  if (!clerkId) return next();

  // 1. Check if user already exists in our local MongoDB
  const existingUser = await User.findOne({ clerkId });

  // 2. If user is missing from MongoDB, sync from Clerk API
  if (!existingUser) {
    logger.info(`User ${clerkId} not found in MongoDB. Triggering Seamless Local Sync...`);

    try {
      // Fetch full details from Clerk API
      const clerkUser = await clerkClient.users.getUser(clerkId);
      
      const email = clerkUser.emailAddresses?.[0]?.emailAddress;
      const firstName = clerkUser.firstName || '';
      const lastName = clerkUser.lastName || '';
      const name = firstName + (lastName ? ' ' + lastName : '');

      // Create the user in our local MongoDB
      await User.create({
        clerkId,
        email,
        name: name || email || 'Clerk User'
      });

      logger.info(`✅ Successfully synced user ${clerkId} (${email}) to local MongoDB`);
    } catch (error) {
      // We log the error but don't block the request so the user can still use the app
      logger.error(`Failed to sync user ${clerkId} from Clerk API:`, error.message);
    }
  }

  next();
});

export default syncUser;
