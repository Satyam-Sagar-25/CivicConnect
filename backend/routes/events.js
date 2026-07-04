import express from 'express';
import {
  createEvent,
  getEvents,
  getEventById,
  toggleJoin,
  deleteEvent,
} from '../controllers/eventController.js';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getEvents);
router.get('/:id', getEventById);

// Protected routes
router.post('/', authenticate, upload.single('image'), createEvent);
router.post('/:id/join', authenticate, toggleJoin);
router.delete('/:id', authenticate, deleteEvent);

export default router;
