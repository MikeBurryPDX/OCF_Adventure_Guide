import { Request, Response, NextFunction } from 'express';
import { vendorsService } from './vendors.service';

// Extend Request to include user
interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    staffType?: string;
  };
}

export const vendorsController = {
  // ============================================================================
  // Vendor Applications
  // ============================================================================

  async getAllVendorApplications(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, business_type, application_year, user_id, limit, offset } = req.query;

      const applications = await vendorsService.getAllVendorApplications({
        status: status as any,
        business_type: business_type as string,
        application_year: application_year ? Number(application_year) : undefined,
        user_id: user_id as string,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });

      res.json({
        success: true,
        data: applications
      });
    } catch (error) {
      next(error);
    }
  },

  async getVendorApplication(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const application = await vendorsService.getVendorApplicationById(id);

      if (!application) {
        res.status(404).json({
          success: false,
          error: { message: 'Vendor application not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: application
      });
    } catch (error) {
      next(error);
    }
  },

  async createVendorApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const application = await vendorsService.createVendorApplication(req.body);
      res.status(201).json({
        success: true,
        data: application
      });
    } catch (error) {
      next(error);
    }
  },

  async updateVendorApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const application = await vendorsService.updateVendorApplication(id, req.body);
      res.json({
        success: true,
        data: application
      });
    } catch (error) {
      next(error);
    }
  },

  async reviewVendorApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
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

      const application = await vendorsService.reviewVendorApplication(id, req.body, userId);
      res.json({
        success: true,
        data: application
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteVendorApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await vendorsService.deleteVendorApplication(id);
      res.json({
        success: true,
        message: 'Vendor application deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Vendor Profiles
  // ============================================================================

  async getAllVendorProfiles(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { is_active, limit, offset } = req.query;

      const profiles = await vendorsService.getAllVendorProfiles({
        is_active: is_active === 'true' ? true : is_active === 'false' ? false : undefined,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });

      res.json({
        success: true,
        data: profiles
      });
    } catch (error) {
      next(error);
    }
  },

  async getVendorProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const profile = await vendorsService.getVendorProfileById(id);

      if (!profile) {
        res.status(404).json({
          success: false,
          error: { message: 'Vendor profile not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: profile
      });
    } catch (error) {
      next(error);
    }
  },

  async updateVendorProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const profile = await vendorsService.updateVendorProfile(id, req.body);
      res.json({
        success: true,
        data: profile
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteVendorProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await vendorsService.deleteVendorProfile(id);
      res.json({
        success: true,
        message: 'Vendor profile deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Booth Assignments
  // ============================================================================

  async assignBooth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const booth = await vendorsService.assignBoothToVendor(req.body);
      res.json({
        success: true,
        data: booth
      });
    } catch (error) {
      next(error);
    }
  },

  async removeBooth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { boothId } = req.params;
      await vendorsService.removeBoothAssignment(boothId);
      res.json({
        success: true,
        message: 'Booth assignment removed successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async getVendorBooths(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { vendorId } = req.params;
      const booths = await vendorsService.getVendorBooths(vendorId);
      res.json({
        success: true,
        data: booths
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Product Listings
  // ============================================================================

  async getVendorProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { vendorId } = req.params;
      const products = await vendorsService.getVendorProducts(vendorId);
      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      next(error);
    }
  },

  async updateVendorProducts(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { vendorId } = req.params;
      const { products } = req.body;

      if (!Array.isArray(products)) {
        res.status(400).json({
          success: false,
          error: { message: 'Products must be an array' }
        });
        return;
      }

      await vendorsService.updateVendorProducts(vendorId, products);
      res.json({
        success: true,
        message: 'Vendor products updated successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Statistics
  // ============================================================================

  async getVendorStatistics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await vendorsService.getVendorStatistics();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
};
