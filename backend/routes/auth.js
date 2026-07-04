import express from 'express';
import { register, login, googleAuth } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', authenticate, login); // authenticate middleware verifies the header token first
router.post('/google', googleAuth);

export default router;
