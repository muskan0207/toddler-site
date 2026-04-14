import { Webhook } from 'svix';
import User from '../models/User.js';

export const clerkWebhook = async (req, res) => {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env');
    return res.status(500).json({ success: false, message: 'Server configured incorrectly: missing webhook secret' });
  }

  const svix_id = req.headers["svix-id"];
  const svix_timestamp = req.headers["svix-timestamp"];
  const svix_signature = req.headers["svix-signature"];

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return res.status(400).json({ success: false, message: 'Error occured -- no svix headers' });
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
    console.error('Error verifying webhook:', err.message);
    return res.status(400).json({ success: false, message: 'Error verifying webhook signature' });
  }

  const { id } = evt.data;
  const eventType = evt.type;
  
  console.log(`Webhook triggered: user ID ${id}, event type: ${eventType}`);

  if (eventType === 'user.created' || eventType === 'user.updated') {
     const email = evt.data.email_addresses?.[0]?.email_address;
     const firstName = evt.data.first_name || '';
     const lastName = evt.data.last_name || '';
     const name = firstName + (lastName ? ' ' + lastName : '');
     
     try {
       await User.findOneAndUpdate(
         { clerkId: id },
         { clerkId: id, email: email, name: name || email },
         { upsert: true, new: true }
       );
       console.log(`✅ Successfully synced user ${id} to MongoDB`);
     } catch(mongoErr) {
       console.error('Database syncing error:', mongoErr);
       return res.status(500).json({ success: false, message: 'Database syncing error' });
     }
  } else if (eventType === 'user.deleted') {
     try {
       await User.findOneAndDelete({ clerkId: id });
       console.log(`🗑️ Successfully deleted user ${id} from MongoDB`);
     } catch(mongoErr) {
       console.error('Database deleting error:', mongoErr);
     }
  }

  return res.status(200).json({ success: true, message: 'Webhook received and processed' });
};
