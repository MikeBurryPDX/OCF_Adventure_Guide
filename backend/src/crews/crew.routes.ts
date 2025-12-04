import { Router } from 'express';
import crewController from './crew.controller';
import { authenticate, authorize, optionalAuth } from '../auth/auth.middleware';

const router = Router();

// Authenticated routes (must come before parameterized routes)
router.get('/user/my-crews', authenticate, crewController.getUserCrews);

// Public routes (optional auth for enhanced features)
router.get('/', optionalAuth, crewController.getAllCrews);
router.get('/:id', optionalAuth, crewController.getCrewById);
router.get('/:id/members', optionalAuth, crewController.getCrewMembers);

// Crew creation (Admin, Developer, and team leads only - authorization checked in controller)
router.post('/', authenticate, crewController.createCrew);

// Crew management routes
router.put('/:id', authenticate, crewController.updateCrew);
router.delete('/:id', authenticate, crewController.deleteCrew);

// Crew membership routes
router.post('/:id/apply', authenticate, crewController.applyToJoinCrew);
router.post('/applications/:applicationId/review', authenticate, crewController.handleApplication);
router.put('/:crewId/members/:memberId', authenticate, crewController.updateMemberRole);
router.delete('/:crewId/members/:memberId', authenticate, crewController.removeMember);

export default router;