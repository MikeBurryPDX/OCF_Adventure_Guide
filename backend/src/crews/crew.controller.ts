import { Request, Response, NextFunction } from 'express';
import crewService from './crew.service';
import { AuthRequest } from '../auth/auth.middleware';

class CrewController {
  /**
   * Get all crews
   */
  async getAllCrews(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { isActive, isRecruiting, category, teamId, teamCategory, teamType } = req.query;

      const crews = await crewService.getAllCrews({
        isActive: isActive !== undefined ? isActive === 'true' : undefined,
        isRecruiting: isRecruiting !== undefined ? isRecruiting === 'true' : undefined,
        category: category as string,  // Deprecated but kept for backward compatibility
        teamId: teamId as string,
        teamCategory: teamCategory as string,
        teamType: teamType as string
      });

      res.json({
        success: true,
        data: crews
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single crew by ID
   */
  async getCrewById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const crew = await crewService.getCrewById(id);

      res.json({
        success: true,
        data: crew
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's crews
   */
  async getUserCrews(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const crews = await crewService.getUserCrews(req.user.id);

      res.json({
        success: true,
        data: crews
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new crew
   */
  async createCrew(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      // Only admins, developers, and users who are team leads can create crews
      // Authorization will be checked in the service layer based on team_lead_id
      const isAdmin = ['admin', 'developer', 'staff_admin', 'vendor_admin', 'entertainment_admin'].includes(req.user.role);

      if (!isAdmin) {
        // Non-admins can create crews if they are a team lead (checked in service)
        // The service will verify team leadership when creating the crew
      }

      const crew = await crewService.createCrew(req.body, req.user.id);

      res.status(201).json({
        success: true,
        data: crew
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a crew
   */
  async updateCrew(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const { id } = req.params;
      const crew = await crewService.updateCrew(id, req.body, req.user.id, req.user.role);

      res.json({
        success: true,
        data: crew
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete/deactivate a crew
   */
  async deleteCrew(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const { id } = req.params;
      const result = await crewService.deleteCrew(id, req.user.id, req.user.role);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get crew members
   */
  async getCrewMembers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { includeApplications } = req.query;

      const members = await crewService.getCrewMembers(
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
   * Apply to join a crew
   */
  async applyToJoinCrew(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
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

      const result = await crewService.applyToJoinCrew(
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
   * Handle crew application (approve/reject)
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

      const result = await crewService.handleApplication(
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
   * Update crew member role/permissions
   */
  async updateMemberRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const { crewId, memberId } = req.params;

      const result = await crewService.updateMemberRole(
        crewId,
        memberId,
        req.body,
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
   * Remove a member from crew
   */
  async removeMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: { message: 'Not authenticated' }
        });
        return;
      }

      const { crewId, memberId } = req.params;

      const result = await crewService.removeMember(
        crewId,
        memberId,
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
}

export default new CrewController();