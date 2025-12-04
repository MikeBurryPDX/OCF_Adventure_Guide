import { Router } from 'express';
import teamController from './team.controller';
import { authenticate, authorize, optionalAuth } from '../auth/auth.middleware';

const router = Router();

// Authenticated routes (must come before parameterized routes)
router.get('/user/my-teams', authenticate, teamController.getUserTeams);

// Team categories endpoint (public)
router.get('/categories/list', teamController.getTeamCategories);

// Public routes (optional auth for enhanced features)
router.get('/', optionalAuth, teamController.getAllTeams);
router.get('/:id', optionalAuth, teamController.getTeamById);
router.get('/:id/members', optionalAuth, teamController.getTeamMembers);
router.get('/:id/crews', optionalAuth, teamController.getTeamCrews);

// Team creation (restricted to admins)
router.post(
  '/',
  authenticate,
  authorize('admin', 'developer', 'staff_admin', 'vendor_admin', 'entertainment_admin'),
  teamController.createTeam
);

// Team management routes
router.put('/:id', authenticate, teamController.updateTeam);

// Team membership routes
router.post('/:id/apply', authenticate, teamController.applyToJoinTeam);
router.post('/applications/:applicationId/review', authenticate, teamController.handleApplication);

// Crew movement within team
router.post('/move-crew-member', authenticate, teamController.moveUserToCrew);

// User suspension (admin only)
router.post(
  '/users/:userId/suspend',
  authenticate,
  authorize('admin', 'developer', 'staff_admin', 'vendor_admin', 'entertainment_admin'),
  teamController.suspendUser
);

export default router;