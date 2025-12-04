import { Router } from 'express';
import { settingsController } from './settings.controller';
import { authenticate } from '../../auth/auth.middleware';
import { requireAdmin } from '../admin.middleware';

const router = Router();

// All settings routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// ============================================================================
// Team Category Routes
// ============================================================================

router.get('/categories', settingsController.getAllTeamCategories);
router.get('/categories/:id', settingsController.getTeamCategory);
router.post('/categories', settingsController.createTeamCategory);
router.put('/categories/:id', settingsController.updateTeamCategory);
router.delete('/categories/:id', settingsController.deleteTeamCategory);

// ============================================================================
// System Settings Routes
// ============================================================================

router.get('/system', settingsController.getAllSystemSettings);
router.get('/system/:key', settingsController.getSystemSetting);
router.get('/system/:key/value', settingsController.getSystemSettingValue);
router.post('/system', settingsController.createSystemSetting);
router.put('/system/:key', settingsController.updateSystemSetting);
router.delete('/system/:key', settingsController.deleteSystemSetting);

// ============================================================================
// Feature Flag Routes
// ============================================================================

router.get('/features', settingsController.getAllFeatureFlags);
router.get('/features/:key', settingsController.getFeatureFlag);
router.get('/features/:key/check', settingsController.checkFeatureEnabled);
router.post('/features', settingsController.createFeatureFlag);
router.put('/features/:key', settingsController.updateFeatureFlag);
router.post('/features/:key/toggle', settingsController.toggleFeatureFlag);
router.delete('/features/:key', settingsController.deleteFeatureFlag);

export default router;
