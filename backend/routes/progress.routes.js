import express from 'express';
import { requireAuth } from '@clerk/express';
import { saveProgress, getProgressHistory, getProgressStats } from '../controller/progressController.js';

const router = express.Router();

// All progress routes are strictly protected
router.use(requireAuth());

router.post('/save', saveProgress);
router.get('/history', getProgressHistory);
router.get('/stats', getProgressStats);

export default router;
