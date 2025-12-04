import { Request, Response, NextFunction } from 'express';
import { securityService } from './security.service';

// Extend Request to include user
interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    staffType?: string;
  };
}

export const securityController = {
  // ============================================================================
  // Security Logs
  // ============================================================================

  async getSecurityLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        user_id,
        event_type,
        severity,
        start_date,
        end_date,
        is_successful,
        limit,
        offset
      } = req.query;

      const logs = await securityService.getSecurityLogs({
        user_id: user_id as string,
        event_type: event_type as any,
        severity: severity as any,
        start_date: start_date as string,
        end_date: end_date as string,
        is_successful: is_successful === 'true' ? true : is_successful === 'false' ? false : undefined,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });

      res.json({
        success: true,
        data: logs
      });
    } catch (error) {
      next(error);
    }
  },

  async getSecurityLog(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const log = await securityService.getSecurityLogById(id);

      if (!log) {
        res.status(404).json({
          success: false,
          error: { message: 'Security log not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: log
      });
    } catch (error) {
      next(error);
    }
  },

  async getUserSecurityHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const { limit } = req.query;

      const history = await securityService.getUserSecurityHistory(
        userId,
        limit ? Number(limit) : undefined
      );

      res.json({
        success: true,
        data: history
      });
    } catch (error) {
      next(error);
    }
  },

  async getSuspiciousIps(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { threshold } = req.query;
      const ips = await securityService.getSuspiciousIps(
        threshold ? Number(threshold) : undefined
      );

      res.json({
        success: true,
        data: ips
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Security Incidents
  // ============================================================================

  async getSecurityIncidents(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        status,
        severity,
        incident_type,
        affected_user_id,
        assigned_to,
        start_date,
        end_date,
        limit,
        offset
      } = req.query;

      const incidents = await securityService.getSecurityIncidents({
        status: status as any,
        severity: severity as any,
        incident_type: incident_type as any,
        affected_user_id: affected_user_id as string,
        assigned_to: assigned_to as string,
        start_date: start_date as string,
        end_date: end_date as string,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });

      res.json({
        success: true,
        data: incidents
      });
    } catch (error) {
      next(error);
    }
  },

  async getSecurityIncident(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const incident = await securityService.getSecurityIncidentById(id);

      if (!incident) {
        res.status(404).json({
          success: false,
          error: { message: 'Security incident not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  },

  async createSecurityIncident(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const incident = await securityService.createSecurityIncident(req.body, userId);
      res.status(201).json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  },

  async updateSecurityIncident(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const incident = await securityService.updateSecurityIncident(id, req.body, userId);
      res.json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  },

  async assignSecurityIncident(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { assigned_to } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      if (!assigned_to) {
        res.status(400).json({
          success: false,
          error: { message: 'assigned_to is required' }
        });
        return;
      }

      const incident = await securityService.assignSecurityIncident(id, assigned_to, userId);
      res.json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  },

  async resolveSecurityIncident(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { notes, actions_taken } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const incident = await securityService.resolveSecurityIncident(
        id,
        { notes, actions_taken },
        userId
      );

      res.json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteSecurityIncident(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await securityService.deleteSecurityIncident(id);
      res.json({
        success: true,
        message: 'Security incident deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Session Management
  // ============================================================================

  async getActiveSessions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { user_id, is_active, limit, offset } = req.query;

      const sessions = await securityService.getActiveSessions({
        user_id: user_id as string,
        is_active: is_active === 'true' ? true : is_active === 'false' ? false : undefined,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });

      res.json({
        success: true,
        data: sessions
      });
    } catch (error) {
      next(error);
    }
  },

  async revokeSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sessionId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      await securityService.revokeSession(sessionId, userId);
      res.json({
        success: true,
        message: 'Session revoked successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async revokeAllUserSessions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const adminId = req.user?.id;

      if (!adminId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const count = await securityService.revokeAllUserSessions(userId, adminId);
      res.json({
        success: true,
        message: `${count} session(s) revoked successfully`,
        data: { count }
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Security Statistics
  // ============================================================================

  async getSecurityStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await securityService.getSecurityStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Account Security Actions
  // ============================================================================

  async lockUserAccount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const { reason } = req.body;
      const adminId = req.user?.id;

      if (!adminId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      if (!reason) {
        res.status(400).json({
          success: false,
          error: { message: 'Reason is required' }
        });
        return;
      }

      await securityService.lockUserAccount(userId, reason, adminId);
      res.json({
        success: true,
        message: 'User account locked successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async unlockUserAccount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const adminId = req.user?.id;

      if (!adminId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      await securityService.unlockUserAccount(userId, adminId);
      res.json({
        success: true,
        message: 'User account unlocked successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async resetUserPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const adminId = req.user?.id;

      if (!adminId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      await securityService.resetUserPassword(userId, adminId);
      res.json({
        success: true,
        message: 'Password reset initiated successfully'
      });
    } catch (error) {
      next(error);
    }
  }
};
