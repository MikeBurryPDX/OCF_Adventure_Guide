import { Router } from 'express';
import { reportsController } from './reports.controller';
import { authenticate } from '../../auth/auth.middleware';
import { requireAdmin } from '../admin.middleware';

const router = Router();

// All reports routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// ============================================================================
// Dashboard Summary
// ============================================================================

router.get('/dashboard', reportsController.getDashboardSummary);

// ============================================================================
// User Analytics Routes
// ============================================================================

router.get('/users/stats', reportsController.getUserStats);
router.get('/users/growth', reportsController.getUserGrowth);
router.get('/users/activity', reportsController.getUserActivity);

// ============================================================================
// Team/Crew Analytics Routes
// ============================================================================

router.get('/teams/stats', reportsController.getTeamStats);
router.get('/crews/stats', reportsController.getCrewStats);
router.get('/teams/membership', reportsController.getTeamMembershipReport);

// ============================================================================
// Activity Analytics Routes
// ============================================================================

router.get('/activity/stats', reportsController.getActivityStats);

// ============================================================================
// Vendor Analytics Routes
// ============================================================================

router.get('/vendors/stats', reportsController.getVendorStats);

// ============================================================================
// Report Definition Routes
// ============================================================================

router.get('/definitions', reportsController.getAllReportDefinitions);
router.get('/definitions/:key', reportsController.getReportDefinition);
router.post('/definitions', reportsController.createReportDefinition);
router.put('/definitions/:key', reportsController.updateReportDefinition);
router.delete('/definitions/:key', reportsController.deleteReportDefinition);

// ============================================================================
// Report Execution Routes
// ============================================================================

router.post('/execute/:key', reportsController.executeReport);
router.get('/executions/:key', reportsController.getReportExecutions);

export default router;
