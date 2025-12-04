import { Request, Response, NextFunction } from 'express';
import { settingsService } from './settings.service';

// Extend Request to include user
interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    staffType?: string;
  };
}

export const settingsController = {
  // ============================================================================
  // Team Categories
  // ============================================================================

  async getAllTeamCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await settingsService.getAllTeamCategories();
      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      next(error);
    }
  },

  async getTeamCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const category = await settingsService.getTeamCategoryById(id);

      if (!category) {
        res.status(404).json({
          success: false,
          error: { message: 'Team category not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: category
      });
    } catch (error) {
      next(error);
    }
  },

  async createTeamCategory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await settingsService.createTeamCategory(req.body);
      res.status(201).json({
        success: true,
        data: category
      });
    } catch (error) {
      next(error);
    }
  },

  async updateTeamCategory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const category = await settingsService.updateTeamCategory(id, req.body);
      res.json({
        success: true,
        data: category
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteTeamCategory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await settingsService.deleteTeamCategory(id);
      res.json({
        success: true,
        message: 'Team category deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // System Settings
  // ============================================================================

  async getAllSystemSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, is_public, is_editable } = req.query;
      const settings = await settingsService.getAllSystemSettings({
        category: category as any,
        is_public: is_public === 'true' ? true : is_public === 'false' ? false : undefined,
        is_editable: is_editable === 'true' ? true : is_editable === 'false' ? false : undefined
      });

      res.json({
        success: true,
        data: settings
      });
    } catch (error) {
      next(error);
    }
  },

  async getSystemSetting(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      const setting = await settingsService.getSystemSettingByKey(key);

      if (!setting) {
        res.status(404).json({
          success: false,
          error: { message: 'System setting not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: setting
      });
    } catch (error) {
      next(error);
    }
  },

  async getSystemSettingValue(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      const value = await settingsService.getSystemSettingValue(key);

      if (value === null) {
        res.status(404).json({
          success: false,
          error: { message: 'System setting not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: { key, value }
      });
    } catch (error) {
      next(error);
    }
  },

  async createSystemSetting(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const setting = await settingsService.createSystemSetting(req.body, userId);
      res.status(201).json({
        success: true,
        data: setting
      });
    } catch (error) {
      next(error);
    }
  },

  async updateSystemSetting(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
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

      const setting = await settingsService.updateSystemSetting(key, req.body, userId);
      res.json({
        success: true,
        data: setting
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteSystemSetting(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      await settingsService.deleteSystemSetting(key);
      res.json({
        success: true,
        message: 'System setting deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Feature Flags
  // ============================================================================

  async getAllFeatureFlags(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { is_enabled, environment, rollout_strategy } = req.query;
      const flags = await settingsService.getAllFeatureFlags({
        is_enabled: is_enabled === 'true' ? true : is_enabled === 'false' ? false : undefined,
        environment: environment as any,
        rollout_strategy: rollout_strategy as any
      });

      res.json({
        success: true,
        data: flags
      });
    } catch (error) {
      next(error);
    }
  },

  async getFeatureFlag(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      const flag = await settingsService.getFeatureFlagByKey(key);

      if (!flag) {
        res.status(404).json({
          success: false,
          error: { message: 'Feature flag not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: flag
      });
    } catch (error) {
      next(error);
    }
  },

  async checkFeatureEnabled(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      const { userId, teamId } = req.query;

      const isEnabled = await settingsService.isFeatureEnabled(
        key,
        (userId as string) || req.user?.id,
        teamId as string
      );

      res.json({
        success: true,
        data: { key, enabled: isEnabled }
      });
    } catch (error) {
      next(error);
    }
  },

  async createFeatureFlag(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const flag = await settingsService.createFeatureFlag(req.body, userId);
      res.status(201).json({
        success: true,
        data: flag
      });
    } catch (error) {
      next(error);
    }
  },

  async updateFeatureFlag(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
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

      const flag = await settingsService.updateFeatureFlag(key, req.body, userId);
      res.json({
        success: true,
        data: flag
      });
    } catch (error) {
      next(error);
    }
  },

  async toggleFeatureFlag(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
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

      const flag = await settingsService.toggleFeatureFlag(key, userId);
      res.json({
        success: true,
        data: flag,
        message: `Feature flag ${flag.is_enabled ? 'enabled' : 'disabled'}`
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteFeatureFlag(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { key } = req.params;
      await settingsService.deleteFeatureFlag(key);
      res.json({
        success: true,
        message: 'Feature flag deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
};
