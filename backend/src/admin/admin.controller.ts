import { Request, Response, NextFunction } from 'express';
import { adminService } from './admin.service';
import db from '../database/db';

// Extend Request to include user
interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    staffType?: string;
  };
}

export const adminController = {
  // Get all users
  async getAllUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await adminService.getAllUsers();
      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      next(error);
    }
  },

  // Get single user
  async getUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const user = await adminService.getUserById(id);

      if (!user) {
        res.status(404).json({
          success: false,
          error: { message: 'User not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  },

  // Update user
  async updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updates = req.body;

      // Validate role if provided
      const validRoles = ['guest', 'visitor', 'staff', 'lead', 'admin', 'developer'];
      if (updates.role && !validRoles.includes(updates.role)) {
        res.status(400).json({
          success: false,
          error: { message: 'Invalid role' }
        });
        return;
      }

      // Validate staff_type if provided
      const validStaffTypes = ['staff', 'staff_so', 'vendor', 'vendor_so', 'entertainer', 'entertainer_so'];
      if (updates.staff_type && !validStaffTypes.includes(updates.staff_type)) {
        res.status(400).json({
          success: false,
          error: { message: 'Invalid staff type' }
        });
        return;
      }

      const user = await adminService.updateUser(id, updates);

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  },

  // Delete user
  async deleteUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      // Don't allow deleting yourself
      if (req.user?.id === id) {
        res.status(400).json({
          success: false,
          error: { message: 'Cannot delete your own account' }
        });
        return;
      }

      await adminService.deleteUser(id);

      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // Get all approval requests
  async getApprovalRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = req.query;
      const requests = await adminService.getApprovalRequests(status as string);

      res.json({
        success: true,
        data: requests
      });
    } catch (error) {
      next(error);
    }
  },

  // Approve request
  async approveRequest(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const reviewerId = req.user?.id;

      if (!reviewerId) {
        res.status(401).json({
          success: false,
          error: { message: 'Reviewer ID not found' }
        });
        return;
      }

      const request = await adminService.approveRequest(id, reviewerId);

      res.json({
        success: true,
        data: request
      });
    } catch (error) {
      next(error);
    }
  },

  // Reject request
  async rejectRequest(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const reviewerId = req.user?.id;
      const { reason } = req.body;

      if (!reviewerId) {
        res.status(401).json({
          success: false,
          error: { message: 'Reviewer ID not found' }
        });
        return;
      }

      const request = await adminService.rejectRequest(id, reviewerId, reason);

      res.json({
        success: true,
        data: request
      });
    } catch (error) {
      next(error);
    }
  },

  // Get system stats
  async getSystemStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await adminService.getSystemStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  },

  // Get audit logs
  async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, action, startDate, endDate, limit = 100, offset = 0 } = req.query;

      const logs = await adminService.getAuditLogs({
        userId: userId as string,
        action: action as string,
        startDate: startDate as string,
        endDate: endDate as string,
        limit: Number(limit),
        offset: Number(offset)
      });

      res.json({
        success: true,
        data: logs
      });
    } catch (error) {
      next(error);
    }
  }
};