import express from 'express';
import { getMe, updateMe, getLeaderboard, getUserById } from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);
router.get('/leaderboard', getLeaderboard); // leaderboard can be public
router.get('/:id', getUserById);

export default router;
