import express from 'express';
import {
  createIssue,
  getIssues,
  getNearbyIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
  toggleSupport,
  addComment,
  addOfficialUpdate,
  verifyIssue,
} from '../controllers/issueController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getIssues);
router.get('/nearby', getNearbyIssues);
router.get('/:id', getIssueById);

// Protected routes
router.post('/', authenticate, upload.single('image'), createIssue);
router.put('/:id', authenticate, updateIssue);
router.delete('/:id', authenticate, deleteIssue);
router.post('/:id/support', authenticate, toggleSupport);
router.post('/:id/comment', authenticate, addComment);
router.post('/:id/update', authenticate, authorize('official', 'admin'), addOfficialUpdate);
router.post('/:id/verify', authenticate, authorize('moderator', 'admin'), verifyIssue);

export default router;
