import { Request, Response, NextFunction } from 'express';
import teamService from './team.service';
import { AuthRequest } from '../auth/auth.middleware';

class TeamController {
  /**
   * Get all teams
   */
  async getAllTeams(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type, isActive, isRecruiting, category } = req.query;

      const teams = await teamService.getAllTeams({
        type: type as any,
        isActive: isActive === 'true',
        isRecruiting: isRecruiting === 'true',
        category: category as string
      });

      res.json({
        success: true,
        data: teams
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single team by ID
   */
  async getTeamById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const team = await teamService.getTeamById(id);

      res.json({
        success: true,
        data: team
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's teams
   */
  async getUserTeams(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const teams = await teamService.getUserTeams(req.user.id);

      res.json({
        success: true,
        data: teams
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new team
   */
  async createTeam(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const team = await teamService.createTeam(req.body, req.user.id);

      res.status(201).json({
        success: true,
        data: team
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a team
   */
  async updateTeam(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const { id } = req.params;
      const team = await teamService.updateTeam(id, req.body, req.user.id, req.user.role);

      res.json({
        success: true,
        data: team
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get team members
   */
  async getTeamMembers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { includeApplications } = req.query;

      const members = await teamService.getTeamMembers(
        id,
        includeApplications === 'true'
      );

      res.json({
        success: true,
        data: members
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get team crews
   */
  async getTeamCrews(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const crews = await teamService.getTeamCrews(id);

      res.json({
        success: true,
        data: crews
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Apply to join a team
   */
  async applyToJoinTeam(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const { id } = req.params;
      const { message, answers } = req.body;

      const result = await teamService.applyToJoinTeam(
        id,
        req.user.id,
        message,
        answers
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle team application (approve/reject)
   */
  async handleApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const { applicationId } = req.params;
      const { action, notes } = req.body;

      if (!['approve', 'reject'].includes(action)) {
        res.status(400).json({
          success: false,
          error: { message: 'Invalid action. Must be "approve" or "reject"' }
        });
        return;
      }

      const result = await teamService.handleApplication(
        applicationId,
        action,
        req.user.id,
        notes
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Move user between crews
   */
  async moveUserToCrew(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const { userId, fromCrewId, toCrewId } = req.body;

      const result = await teamService.moveUserToCrew(
        userId,
        fromCrewId,
        toCrewId,
        req.user.id,
        req.user.role
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Suspend or unsuspend a user
   */
  async suspendUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      // Only admins can suspend users
      if (!['admin', 'developer', 'staff_admin', 'vendor_admin', 'entertainment_admin'].includes(req.user.role)) {
        res.status(403).json({
          success: false,
          error: { message: 'Insufficient permissions to suspend users' }
        });
        return;
      }

      const { userId } = req.params;
      const { suspend, reason } = req.body;

      const result = await teamService.suspendUser(
        userId,
        suspend,
        reason,
        req.user.id
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get distinct team categories
   */
  async getTeamCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await teamService.getTeamCategories();

      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new TeamController();