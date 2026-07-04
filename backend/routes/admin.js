import express from 'express';
import {
  getStats,
  getUsers,
  updateUserRole,
  exportData,
  getAIStats,
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.get('/export', exportData);
router.get('/ai-stats', getAIStats);
router.get('/departments', getDepartments);
router.post('/departments', createDepartment);
router.put('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

export default router;
