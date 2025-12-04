import { Router } from 'express';
import { securityController } from './security.controller';
import { authenticate } from '../../auth/auth.middleware';
import { requireAdmin } from '../admin.middleware';

const router = Router();

// All security routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// ============================================================================
// Security Log Routes
// ============================================================================

router.get('/logs', securityController.getSecurityLogs);
router.get('/logs/:id', securityController.getSecurityLog);
router.get('/logs/user/:userId', securityController.getUserSecurityHistory);
router.get('/suspicious-ips', securityController.getSuspiciousIps);

// ============================================================================
// Security Incident Routes
// ============================================================================

router.get('/incidents', securityController.getSecurityIncidents);
router.get('/incidents/:id', securityController.getSecurityIncident);
router.post('/incidents', securityController.createSecurityIncident);
router.put('/incidents/:id', securityController.updateSecurityIncident);
router.post('/incidents/:id/assign', securityController.assignSecurityIncident);
router.post('/incidents/:id/resolve', securityController.resolveSecurityIncident);
router.delete('/incidents/:id', securityController.deleteSecurityIncident);

// ============================================================================
// Session Management Routes
// ============================================================================

router.get('/sessions', securityController.getActiveSessions);
router.delete('/sessions/:sessionId', securityController.revokeSession);
router.delete('/sessions/user/:userId', securityController.revokeAllUserSessions);

// ============================================================================
// Security Statistics Routes
// ============================================================================

router.get('/stats', securityController.getSecurityStats);

// ============================================================================
// Account Security Action Routes
// ============================================================================

router.post('/accounts/:userId/lock', securityController.lockUserAccount);
router.post('/accounts/:userId/unlock', securityController.unlockUserAccount);
router.post('/accounts/:userId/reset-password', securityController.resetUserPassword);

export default router;
