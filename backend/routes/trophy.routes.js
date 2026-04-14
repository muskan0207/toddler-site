import express from 'express';
import { requireAuth } from '@clerk/express';
import { awardTrophy, getUserTrophies } from '../controller/trophyController.js';

const router = express.Router();

// All trophy routes are strictly protected
router.use(requireAuth());

router.post('/award', awardTrophy);
router.get('/earned', getUserTrophies);

export default router;
