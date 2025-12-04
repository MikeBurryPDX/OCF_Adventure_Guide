import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import knex from '../database/db';
import { redisClient } from '../services/redis';
import { AppError } from '../utils/errors';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    staffType?: string;
  };
}

/**
 * Verify JWT token middleware
 */
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401);
    }

    const token = authHeader.substring(7);

    // Check if token is blacklisted
    const isBlacklisted = await redisClient.get(`token:blacklist:${token}`);
    if (isBlacklisted) {
      throw new AppError('Token has been revoked', 401);
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Get user from database to ensure they still exist and are active
    const user = await knex('users')
      .select('id', 'email', 'role', 'staff_type', 'is_active', 'is_banned')
      .where('id', decoded.userId)
      .first();

    if (!user) {
      throw new AppError('User not found', 401);
    }

    if (!user.is_active) {
      throw new AppError('Account is disabled', 403);
    }

    if (user.is_banned) {
      throw new AppError('Account is banned', 403);
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      staffType: user.staff_type
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError('Token expired', 401));
    } else if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Invalid token', 401));
    } else {
      next(error);
    }
  }
};

/**
 * Optional authentication - doesn't fail if no token
 */
export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);

    // Check if token is blacklisted
    const isBlacklisted = await redisClient.get(`token:blacklist:${token}`);
    if (isBlacklisted) {
      return next();
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Get user from database
    const user = await knex('users')
      .select('id', 'email', 'role', 'staff_type', 'is_active', 'is_banned')
      .where('id', decoded.userId)
      .first();

    if (user && user.is_active && !user.is_banned) {
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        staffType: user.staff_type
      };
    }

    next();
  } catch (error) {
    // Ignore errors for optional auth
    next();
  }
};

/**
 * Check if user has required role
 */
export const authorize = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    const roleHierarchy: { [key: string]: number } = {
      'guest': 0,
      'visitor': 1,
      'staff': 2,
      'lead': 3,
      'admin': 4,
      'developer': 5
    };

    const userRoleLevel = roleHierarchy[req.user.role] || 0;

    // Check if user has any of the allowed roles or higher
    const hasPermission = allowedRoles.some(role => {
      const requiredLevel = roleHierarchy[role] || 0;
      return userRoleLevel >= requiredLevel;
    });

    if (!hasPermission) {
      return next(new AppError('Insufficient permissions', 403));
    }

    next();
  };
};

/**
 * Check if user has specific staff type
 */
export const requireStaffType = (...allowedTypes: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    // Admins and developers bypass staff type requirements
    if (req.user.role === 'admin' || req.user.role === 'developer') {
      return next();
    }

    if (!req.user.staffType || !allowedTypes.includes(req.user.staffType)) {
      return next(new AppError('Invalid staff type for this operation', 403));
    }

    next();
  };
};

/**
 * Check if user owns the resource or is admin
 */
export const ownerOrAdmin = (getUserId: (req: AuthRequest) => string | undefined) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    // Admins and developers can access any resource
    if (req.user.role === 'admin' || req.user.role === 'developer') {
      return next();
    }

    const resourceUserId = getUserId(req);

    if (!resourceUserId || resourceUserId !== req.user.id) {
      return next(new AppError('Access denied', 403));
    }

    next();
  };
};

/**
 * Rate limiting per user
 */
export const userRateLimit = (maxRequests: number, windowMs: number) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next();
    }

    const key = `rate:${req.user.id}:${req.path}`;
    const current = await redisClient.incr(key);

    if (current === 1) {
      await redisClient.expire(key, Math.ceil(windowMs / 1000));
    }

    if (current > maxRequests) {
      return next(new AppError('Too many requests', 429));
    }

    next();
  };
};

/**
 * Check privacy settings for resource access
 */
export const checkPrivacy = (
  getResourceOwnerId: (req: AuthRequest) => Promise<string | undefined>,
  privacyField: string = 'profile_visibility'
) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resourceOwnerId = await getResourceOwnerId(req);

      if (!resourceOwnerId) {
        return next();
      }

      // Owner can always access their own resources
      if (req.user && req.user.id === resourceOwnerId) {
        return next();
      }

      // Get privacy setting
      const owner = await knex('users')
        .select(privacyField)
        .where('id', resourceOwnerId)
        .first();

      if (!owner) {
        return next(new AppError('Resource not found', 404));
      }

      const privacyLevel = owner[privacyField];

      // Check access based on privacy level
      switch (privacyLevel) {
        case 'public':
          // Anyone can access
          return next();

        case 'crew_only':
          // Check if users share a crew
          if (!req.user) {
            return next(new AppError('Authentication required', 401));
          }

          const sharedCrew = await knex('crew_members as cm1')
            .join('crew_members as cm2', 'cm1.crew_id', 'cm2.crew_id')
            .where('cm1.user_id', req.user.id)
            .where('cm2.user_id', resourceOwnerId)
            .where('cm1.status', 'approved')
            .where('cm2.status', 'approved')
            .first();

          if (!sharedCrew) {
            return next(new AppError('Access restricted to crew members', 403));
          }
          return next();

        case 'staff_only':
          // Only staff and above can access
          if (!req.user) {
            return next(new AppError('Authentication required', 401));
          }

          const roleHierarchy: { [key: string]: number } = {
            'guest': 0,
            'visitor': 1,
            'staff': 2,
            'lead': 3,
            'admin': 4,
            'developer': 5
          };

          if (roleHierarchy[req.user.role] < 2) {
            return next(new AppError('Access restricted to staff', 403));
          }
          return next();

        case 'private':
          // Only owner, admins, and developers can access
          if (!req.user) {
            return next(new AppError('Access denied', 403));
          }

          if (req.user.role !== 'admin' && req.user.role !== 'developer') {
            return next(new AppError('Access denied', 403));
          }
          return next();

        default:
          return next(new AppError('Invalid privacy setting', 500));
      }
    } catch (error) {
      next(error);
    }
  };
};