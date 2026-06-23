import { Webhook } from 'svix';
import User from '../models/User.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

export const clerkWebhook = catchAsync(async (req, res, next) => {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    logger.error('CRITICAL: CLERK_WEBHOOK_SECRET is missing from .env');
    return next(new AppError('Server configuration error', 500));
  }

  const svix_id = req.headers["svix-id"];
  const svix_timestamp = req.headers["svix-timestamp"];
  const svix_signature = req.headers["svix-signature"];

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return next(new AppError('Missing svix headers', 400));
  }

  // The request body must be parsed as a raw string (Buffer)
  const body = req.body.toString();

  const wh = new Webhook(WEBHOOK_SECRET);
  let evt;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    });
  } catch (err) {
    logger.warn(`Webhook verification failed: ${err.message}`);
    return next(new AppError('Webhook signature verification failed', 400));
  }

  const { id } = evt.data;
  const eventType = evt.type;
  
  logger.info(`Webhook event received: ${eventType} (User ID: ${id})`);

  if (eventType === 'user.created' || eventType === 'user.updated') {
     const email = evt.data.email_addresses?.[0]?.email_address;
     const firstName = evt.data.first_name || '';
     const lastName = evt.data.last_name || '';
     const name = firstName + (lastName ? ' ' + lastName : '');
     
     await User.findOneAndUpdate(
       { clerkId: id },
       { clerkId: id, email: email, name: name || email },
       { upsert: true, new: true }
     );
     logger.info(`✅ Successfully synced user ${id} (Event: ${eventType})`);
  } else if (eventType === 'user.deleted') {
     await User.findOneAndDelete({ clerkId: id });
     logger.info(`🗑️ Successfully deleted user ${id} from database`);
  }

  res.status(200).json({ success: true, message: 'Webhook processed' });
});
