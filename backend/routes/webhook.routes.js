import express from 'express';
import { clerkWebhook } from '../controller/webhookController.js';

const router = express.Router();

// Note: Ensure this route receives the raw request body Buffer, not parsed JSON
router.post('/clerk', express.raw({ type: 'application/json' }), clerkWebhook);

export default router;
