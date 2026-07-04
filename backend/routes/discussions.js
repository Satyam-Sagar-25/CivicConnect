import express from 'express';
import {
  createDiscussion,
  getDiscussions,
  getDiscussionById,
  toggleLike,
  addComment,
  deleteDiscussion,
  deleteComment,
  updateComment
} from '../controllers/discussionController.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getDiscussions);
router.get('/:id', optionalAuth, getDiscussionById);

// Protected routes
router.post('/', authenticate, upload.single('coverImage'), createDiscussion);
router.post('/:id/like', authenticate, toggleLike);
router.post('/:id/comment', authenticate, addComment);
router.put('/:discussionId/comments/:commentId', authenticate, updateComment);
router.delete('/:id', authenticate, deleteDiscussion);
router.delete('/:discussionId/comments/:commentId', authenticate, deleteComment);

export default router;
