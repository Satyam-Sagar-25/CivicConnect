import express from 'express';
import { getAssignedIssues, getOfficialStats } from '../controllers/officialController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('official', 'admin'));

router.get('/assigned', getAssignedIssues);
router.get('/stats', getOfficialStats);

export default router;
