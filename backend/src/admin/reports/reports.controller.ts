import { Request, Response, NextFunction } from 'express';
import { reportsService } from './reports.service';

// Extend Request to include user
interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    staffType?: string;
  };
}

export const reportsController = {
  // ============================================================================
  // User Analytics
  // ============================================================================

  async getUserStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await reportsService.getUserStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  },

  async getUserGrowth(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { start_date, end_date } = req.query;
      const growth = await reportsService.getUserGrowth({
        start_date: start_date as string,
        end_date: end_date as string
      });
      res.json({
        success: true,
        data: growth
      });
    } catch (error) {
      next(error);
    }
  },

  async getUserActivity(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { limit, offset } = req.query;
      const activity = await reportsService.getUserActivity({
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });
      res.json({
        success: true,
        data: activity
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Team/Crew Analytics
  // ============================================================================

  async getTeamStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await reportsService.getTeamStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  },

  async getCrewStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await reportsService.getCrewStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  },

  async getTeamMembershipReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { limit, offset } = req.query;
      const report = await reportsService.getTeamMembershipReport({
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });
      res.json({
        success: true,
        data: report
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Activity Analytics
  // ============================================================================

  async getActivityStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await reportsService.getActivityStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Vendor Analytics
  // ============================================================================

  async getVendorStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await reportsService.getVendorStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Report Definitions
  // ============================================================================

  async getAllReportDefinitions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, is_active, is_public } = req.query;
      const reports = await reportsService.getAllReportDefinitions({
        category: category as any,
        is_active: is_active === 'true' ? true : is_active === 'false' ? false : undefined,
        is_public: is_public === 'true' ? true : is_public === 'false' ? false : undefined
      });

      res.json({
        success: true,
        data: reports
      });
    } catch (error) {
      next(error);
    }
  },

  async getReportDefinition(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      const report = await reportsService.getReportDefinitionByKey(key);

      if (!report) {
        res.status(404).json({
          success: false,
          error: { message: 'Report definition not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: report
      });
    } catch (error) {
      next(error);
    }
  },

  async createReportDefinition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const report = await reportsService.createReportDefinition(req.body, userId);
      res.status(201).json({
        success: true,
        data: report
      });
    } catch (error) {
      next(error);
    }
  },

  async updateReportDefinition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const report = await reportsService.updateReportDefinition(key, req.body, userId);
      res.json({
        success: true,
        data: report
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteReportDefinition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      await reportsService.deleteReportDefinition(key);
      res.json({
        success: true,
        message: 'Report definition deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Report Execution
  // ============================================================================

  async executeReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      const { parameters, output_format } = req.body;
      const userId = req.user?.id;

      const result = await reportsService.executeReport(
        {
          report_key: key,
          parameters,
          output_format
        },
        userId
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  },

  async getReportExecutions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      const { limit, offset } = req.query;

      const executions = await reportsService.getReportExecutions(key, {
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });

      res.json({
        success: true,
        data: executions
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Dashboard Summary (Combined Stats)
  // ============================================================================

  async getDashboardSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const [userStats, teamStats, crewStats, activityStats, vendorStats] = await Promise.all([
        reportsService.getUserStats(),
        reportsService.getTeamStats(),
        reportsService.getCrewStats(),
        reportsService.getActivityStats(),
        reportsService.getVendorStats()
      ]);

      res.json({
        success: true,
        data: {
          users: userStats,
          teams: teamStats,
          crews: crewStats,
          activity: activityStats,
          vendors: vendorStats,
          timestamp: new Date()
        }
      });
    } catch (error) {
      next(error);
    }
  }
};
