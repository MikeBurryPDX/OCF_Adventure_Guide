import { Request, Response, NextFunction } from 'express';
import authService from './auth.service';
import { AuthRequest } from './auth.middleware';
import { AppError } from '../utils/errors';
// Temporarily removed express-validator due to Docker build issues
// import { validationResult } from 'express-validator';
import knex from '../database/db';

export class AuthController {
  /**
   * Register new user
   * POST /api/auth/register
   */
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validation temporarily disabled
      // const errors = validationResult(req);
      // if (!errors.isEmpty()) {
      //   throw new AppError('Validation failed', 400, errors.array());
      // }

      const { email, password, firstName, lastName, username } = req.body;

      const result = await authService.register({
        email,
        password,
        firstName,
        lastName,
        username,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Login user
   * POST /api/auth/login
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validation temporarily disabled
      // const errors = validationResult(req);
      // if (!errors.isEmpty()) {
      //   throw new AppError('Validation failed', 400, errors.array());
      // }

      const { email, password, twoFactorCode } = req.body;

      const result = await authService.login({
        email,
        password,
        twoFactorCode,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      if (result.requires2FA) {
        res.status(200).json({
          success: true,
          message: '2FA required',
          data: {
            requires2FA: true,
            tempToken: result.tokens.tempToken
          }
        });
      } else {
        res.status(200).json({
          success: true,
          message: 'Login successful',
          data: result
        });
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify 2FA code
   * POST /api/auth/2fa/verify
   */
  async verify2FA(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, code, tempToken } = req.body;

      if (!userId || !code || !tempToken) {
        throw new AppError('Missing required fields', 400);
      }

      const result = await authService.verify2FA(userId, code, tempToken);

      res.status(200).json({
        success: true,
        message: '2FA verification successful',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Enable 2FA
   * POST /api/auth/2fa/enable
   */
  async enable2FA(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const result = await authService.enable2FA(req.user.id);

      res.status(200).json({
        success: true,
        message: '2FA setup initiated',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Confirm 2FA setup
   * POST /api/auth/2fa/confirm
   */
  async confirm2FA(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { code } = req.body;

      if (!code) {
        throw new AppError('Verification code required', 400);
      }

      const result = await authService.confirm2FA(req.user.id, code);

      res.status(200).json({
        success: true,
        message: '2FA enabled successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Disable 2FA
   * POST /api/auth/2fa/disable
   */
  async disable2FA(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { password } = req.body;

      if (!password) {
        throw new AppError('Password required', 400);
      }

      await authService.disable2FA(req.user.id, password);

      res.status(200).json({
        success: true,
        message: '2FA disabled successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Refresh tokens
   * POST /api/auth/refresh
   */
  async refreshTokens(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError('Refresh token required', 400);
      }

      const result = await authService.refreshTokens(refreshToken);

      res.status(200).json({
        success: true,
        message: 'Tokens refreshed successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout user
   * POST /api/auth/logout
   */
  async logout(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const token = req.headers.authorization?.substring(7) || '';
      await authService.logout(req.user.id, token);

      res.status(200).json({
        success: true,
        message: 'Logout successful'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout from all devices
   * POST /api/auth/logout-all
   */
  async logoutAll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      await authService.logoutAll(req.user.id);

      res.status(200).json({
        success: true,
        message: 'Logged out from all devices'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user
   * GET /api/auth/me
   */
  async getCurrentUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const user = await knex('users')
        .select(
          'id',
          'email',
          'username',
          'first_name',
          'last_name',
          'display_name',
          'phone',
          'role',
          'staff_type',
          'email_verified',
          'phone_verified',
          'two_factor_enabled',
          'profile_visibility',
          'location_visibility',
          'contact_visibility',
          'searchable',
          'bio',
          'avatar_url',
          'is_active',
          'last_login_at',
          'created_at',
          'updated_at'
        )
        .where('id', req.user.id)
        .first();

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Get user's crews
      const crews = await knex('crew_members')
        .join('crews', 'crew_members.crew_id', 'crews.id')
        .select(
          'crews.id',
          'crews.name',
          'crews.code',
          'crew_members.role',
          'crew_members.status',
          'crew_members.joined_at'
        )
        .where('crew_members.user_id', req.user.id)
        .where('crew_members.status', 'approved');

      res.status(200).json({
        success: true,
        data: {
          user,
          crews
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update current user profile
   * PUT /api/auth/me
   */
  async updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const allowedFields = [
        'first_name',
        'last_name',
        'display_name',
        'phone',
        'bio',
        'profile_visibility',
        'location_visibility',
        'contact_visibility',
        'searchable',
        'emergency_contact',
        'dietary_restrictions',
        'accessibility_needs'
      ];

      const updates: any = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      if (Object.keys(updates).length === 0) {
        throw new AppError('No valid fields to update', 400);
      }

      updates.updated_at = knex.fn.now();

      const [user] = await knex('users')
        .where('id', req.user.id)
        .update(updates)
        .returning('*');

      // Remove sensitive fields
      delete user.password_hash;
      delete user.two_factor_secret;
      delete user.recovery_codes;

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change password
   * POST /api/auth/change-password
   */
  async changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        throw new AppError('Current and new passwords required', 400);
      }

      // Verify current password
      const user = await knex('users')
        .where('id', req.user.id)
        .first();

      const bcrypt = require('bcrypt');
      const isValid = await bcrypt.compare(currentPassword, user.password_hash);

      if (!isValid) {
        throw new AppError('Current password is incorrect', 401);
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, 10);

      // Update password
      await knex('users')
        .where('id', req.user.id)
        .update({
          password_hash: newPasswordHash,
          updated_at: knex.fn.now()
        });

      // Logout from all devices for security
      await authService.logoutAll(req.user.id);

      res.status(200).json({
        success: true,
        message: 'Password changed successfully. Please login again.'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get active sessions
   * GET /api/auth/sessions
   */
  async getSessions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const sessions = await knex('sessions')
        .select(
          'id',
          'ip_address',
          'user_agent',
          'created_at',
          'expires_at'
        )
        .where('user_id', req.user.id)
        .where('is_active', true)
        .orderBy('created_at', 'desc');

      res.status(200).json({
        success: true,
        data: sessions
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Revoke specific session
   * DELETE /api/auth/sessions/:sessionId
   */
  async revokeSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { sessionId } = req.params;

      const session = await knex('sessions')
        .where('id', sessionId)
        .where('user_id', req.user.id)
        .first();

      if (!session) {
        throw new AppError('Session not found', 404);
      }

      // Blacklist tokens from this session
      if (session.token) {
        await authService['blacklistToken'](session.token);
      }
      if (session.refresh_token) {
        await authService['blacklistToken'](session.refresh_token);
      }

      // Deactivate session
      await knex('sessions')
        .where('id', sessionId)
        .update({ is_active: false });

      res.status(200).json({
        success: true,
        message: 'Session revoked successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Apple OAuth login/register
   * POST /api/auth/apple
   */
  async appleAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { idToken, nonce, user: userData } = req.body;
      const mode = req.query.mode as string; // 'register' or 'login'

      if (!idToken) {
        throw new AppError('Apple ID token is required', 400);
      }

      // Verify the Apple ID token
      const appleData = await authService.verifyAppleToken(idToken, nonce);

      if (!appleData.sub) {
        throw new AppError('Invalid Apple ID token', 401);
      }

      // Extract user data from either the token or the userData (first time only)
      const email = appleData.email || userData?.email;
      const firstName = appleData.name?.firstName || userData?.name?.firstName;
      const lastName = appleData.name?.lastName || userData?.name?.lastName;

      if (!email) {
        throw new AppError('Email is required for Apple Sign In', 400);
      }

      // Handle OAuth login/registration
      const result = await authService.handleOAuthLogin(
        'apple',
        appleData.sub,
        email,
        firstName,
        lastName,
        req.ip,
        req.get('user-agent')
      );

      res.status(200).json({
        success: true,
        message: result.isNewUser ? 'Registration successful' : 'Login successful',
        data: {
          user: result.user,
          tokens: result.tokens,
          isNewUser: result.isNewUser
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Apple OAuth callback (for web-based flow)
   * POST /api/auth/apple/callback
   */
  async appleCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { code, id_token, state, user } = req.body;

      if (!id_token) {
        throw new AppError('Apple ID token is required', 400);
      }

      // Verify the Apple ID token
      const appleData = await authService.verifyAppleToken(id_token);

      if (!appleData.sub) {
        throw new AppError('Invalid Apple ID token', 401);
      }

      // Parse user data if provided (first-time sign in)
      let userData = null;
      if (user) {
        try {
          userData = typeof user === 'string' ? JSON.parse(user) : user;
        } catch (e) {
          // Ignore parsing errors
        }
      }

      const email = appleData.email || userData?.email;
      const firstName = userData?.name?.firstName;
      const lastName = userData?.name?.lastName;

      if (!email) {
        throw new AppError('Email is required for Apple Sign In', 400);
      }

      // Handle OAuth login/registration
      const result = await authService.handleOAuthLogin(
        'apple',
        appleData.sub,
        email,
        firstName,
        lastName,
        req.ip,
        req.get('user-agent')
      );

      // For web callback, redirect to frontend with tokens
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const redirectUrl = new URL(`${frontendUrl}/auth/callback`);
      redirectUrl.searchParams.append('token', result.tokens.accessToken);
      redirectUrl.searchParams.append('refreshToken', result.tokens.refreshToken);
      redirectUrl.searchParams.append('provider', 'apple');

      res.redirect(redirectUrl.toString());
    } catch (error) {
      // On error, redirect to frontend with error message
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const errorMessage = error instanceof AppError ? error.message : 'Authentication failed';
      res.redirect(`${frontendUrl}/auth/error?message=${encodeURIComponent(errorMessage)}`);
    }
  }
}

export default new AuthController();