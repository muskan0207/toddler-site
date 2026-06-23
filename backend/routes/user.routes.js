import express from 'express';
import { requireAuth } from '@clerk/express';
import { getMe, deleteAccount } from '../controller/userController.js';

const router = express.Router();

// User routes are protected by default
router.use(requireAuth());

router.get('/me', getMe);
router.delete('/delete-account', deleteAccount);

export default router;
