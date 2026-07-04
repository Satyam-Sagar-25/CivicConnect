import express from 'express';
import { analyzeImage, chatbot, detectDuplicate } from '../controllers/aiController.js';
import { optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/analyze-image', upload.single('image'), analyzeImage);
router.post('/chat', optionalAuth, chatbot);
router.post('/check-duplicate', detectDuplicate);

export default router;
