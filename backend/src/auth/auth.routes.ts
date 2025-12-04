import { Router } from 'express';
// Temporarily removed express-validator due to Docker build issues
// import { body } from 'express-validator';
import authController from './auth.controller';
import { authenticate, authorize, userRateLimit } from './auth.middleware';

const router = Router();

// Public routes
router.post('/register',
  // Validation temporarily disabled
  // [
  //   body('email').isEmail().normalizeEmail(),
  //   body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  //   body('firstName').notEmpty().trim(),
  //   body('lastName').notEmpty().trim(),
  //   body('username').optional().isAlphanumeric().isLength({ min: 3, max: 30 })
  // ],
  authController.register
);

router.post('/login',
  // Validation temporarily disabled
  // [
  //   body('email').isEmail().normalizeEmail(),
  //   body('password').notEmpty()
  // ],
  authController.login
);

router.post('/2fa/verify',
  authController.verify2FA
);

router.post('/refresh',
  authController.refreshTokens
);

// OAuth routes
router.post('/apple',
  authController.appleAuth
);

router.post('/apple/callback',
  authController.appleCallback
);

// Protected routes
router.post('/logout',
  authenticate,
  authController.logout
);

router.post('/logout-all',
  authenticate,
  authController.logoutAll
);

router.get('/me',
  authenticate,
  authController.getCurrentUser
);

router.put('/me',
  authenticate,
  userRateLimit(10, 60000), // 10 requests per minute
  authController.updateProfile
);

router.post('/change-password',
  authenticate,
  // Validation temporarily disabled
  // [
  //   body('currentPassword').notEmpty(),
  //   body('newPassword').isLength({ min: 8 })
  // ],
  authController.changePassword
);

// 2FA management
router.post('/2fa/enable',
  authenticate,
  authController.enable2FA
);

router.post('/2fa/confirm',
  authenticate,
  authController.confirm2FA
);

router.post('/2fa/disable',
  authenticate,
  authController.disable2FA
);

// Session management
router.get('/sessions',
  authenticate,
  authController.getSessions
);

router.delete('/sessions/:sessionId',
  authenticate,
  authController.revokeSession
);

export default router;