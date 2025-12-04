import { Router } from 'express';
import { adminController } from './admin.controller';
import { authenticate } from '../auth/auth.middleware';
import { requireAdmin } from './admin.middleware';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// User management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Approval request management
router.get('/approval-requests', adminController.getApprovalRequests);
router.post('/approval-requests/:id/approve', adminController.approveRequest);
router.post('/approval-requests/:id/reject', adminController.rejectRequest);

// System stats and monitoring
router.get('/stats', adminController.getSystemStats);
router.get('/audit-logs', adminController.getAuditLogs);

export default router;