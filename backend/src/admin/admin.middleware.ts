import { Request, Response, NextFunction } from 'express';

// Extend Request to include user
interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    staffType?: string;
  };
}

// Middleware to check if user is admin or developer
export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: { message: 'Authentication required' }
    });
    return;
  }

  if (req.user.role !== 'admin' && req.user.role !== 'developer') {
    res.status(403).json({
      success: false,
      error: { message: 'Admin access required' }
    });
    return;
  }

  next();
};

// Middleware to check if user is at least a lead
export const requireLead = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: { message: 'Authentication required' }
    });
    return;
  }

  const allowedRoles = ['lead', 'admin', 'developer'];
  if (!allowedRoles.includes(req.user.role)) {
    res.status(403).json({
      success: false,
      error: { message: 'Lead access or higher required' }
    });
    return;
  }

  next();
};

// Middleware to check if user is at least staff
export const requireStaff = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: { message: 'Authentication required' }
    });
    return;
  }

  const allowedRoles = ['staff', 'lead', 'admin', 'developer'];
  if (!allowedRoles.includes(req.user.role)) {
    res.status(403).json({
      success: false,
      error: { message: 'Staff access or higher required' }
    });
    return;
  }

  next();
};