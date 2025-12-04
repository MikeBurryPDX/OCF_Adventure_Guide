import { Request, Response, NextFunction } from 'express';
import { contentService } from './content.service';

// Extend Request to include user
interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    staffType?: string;
  };
}

export const contentController = {
  // ============================================================================
  // Content Items
  // ============================================================================

  async getAllContentItems(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type, category, is_published, is_featured, is_pinned, search, limit, offset } = req.query;

      const items = await contentService.getAllContentItems({
        type: type as any,
        category: category as string,
        is_published: is_published === 'true' ? true : is_published === 'false' ? false : undefined,
        is_featured: is_featured === 'true' ? true : is_featured === 'false' ? false : undefined,
        is_pinned: is_pinned === 'true' ? true : is_pinned === 'false' ? false : undefined,
        search: search as string,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });

      res.json({
        success: true,
        data: items
      });
    } catch (error) {
      next(error);
    }
  },

  async getContentItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const item = await contentService.getContentItemById(id);

      if (!item) {
        res.status(404).json({
          success: false,
          error: { message: 'Content item not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: item
      });
    } catch (error) {
      next(error);
    }
  },

  async getContentItemBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug } = req.params;
      const item = await contentService.getContentItemBySlug(slug);

      if (!item) {
        res.status(404).json({
          success: false,
          error: { message: 'Content item not found' }
        });
        return;
      }

      // Increment view count
      await contentService.incrementViewCount(item.id);

      res.json({
        success: true,
        data: item
      });
    } catch (error) {
      next(error);
    }
  },

  async createContentItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { message: 'User ID not found' }
        });
        return;
      }

      const item = await contentService.createContentItem(req.body, userId);
      res.status(201).json({
        success: true,
        data: item
      });
    } catch (error) {
      next(error);
    }
  },

  async updateContentItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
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

      const item = await contentService.updateContentItem(id, req.body, userId);
      res.json({
        success: true,
        data: item
      });
    } catch (error) {
      next(error);
    }
  },

  async publishContentItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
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

      const item = await contentService.publishContentItem(id, userId);
      res.json({
        success: true,
        data: item
      });
    } catch (error) {
      next(error);
    }
  },

  async unpublishContentItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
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

      const item = await contentService.unpublishContentItem(id, userId);
      res.json({
        success: true,
        data: item
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteContentItem(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await contentService.deleteContentItem(id);
      res.json({
        success: true,
        message: 'Content item deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Announcements
  // ============================================================================

  async getAllAnnouncements(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const announcements = await contentService.getAllAnnouncements();
      res.json({
        success: true,
        data: announcements
      });
    } catch (error) {
      next(error);
    }
  },

  async getActiveAnnouncements(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const announcements = await contentService.getActiveAnnouncements();
      res.json({
        success: true,
        data: announcements
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // FAQs
  // ============================================================================

  async getAllFAQs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const faqs = await contentService.getAllFAQs();
      res.json({
        success: true,
        data: faqs
      });
    } catch (error) {
      next(error);
    }
  },

  async getFAQsByCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category } = req.params;
      const faqs = await contentService.getFAQsByCategory(category);
      res.json({
        success: true,
        data: faqs
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Pages
  // ============================================================================

  async getAllPages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pages = await contentService.getAllPages();
      res.json({
        success: true,
        data: pages
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // POIs
  // ============================================================================

  async getAllPOIs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, type, is_active, is_featured, visibility, search, limit, offset } = req.query;

      const pois = await contentService.getAllPOIs({
        category: category as string,
        type: type as string,
        is_active: is_active === 'true' ? true : is_active === 'false' ? false : undefined,
        is_featured: is_featured === 'true' ? true : is_featured === 'false' ? false : undefined,
        visibility: visibility as any,
        search: search as string,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined
      });

      res.json({
        success: true,
        data: pois
      });
    } catch (error) {
      next(error);
    }
  },

  async getPOI(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const poi = await contentService.getPOIById(id);

      if (!poi) {
        res.status(404).json({
          success: false,
          error: { message: 'POI not found' }
        });
        return;
      }

      res.json({
        success: true,
        data: poi
      });
    } catch (error) {
      next(error);
    }
  },

  async createPOI(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const poi = await contentService.createPOI(req.body);
      res.status(201).json({
        success: true,
        data: poi
      });
    } catch (error) {
      next(error);
    }
  },

  async updatePOI(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const poi = await contentService.updatePOI(id, req.body);
      res.json({
        success: true,
        data: poi
      });
    } catch (error) {
      next(error);
    }
  },

  async deletePOI(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await contentService.deletePOI(id);
      res.json({
        success: true,
        message: 'POI deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  async getPOIsByCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category } = req.params;
      const pois = await contentService.getPOIsByCategory(category);
      res.json({
        success: true,
        data: pois
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================================
  // Statistics
  // ============================================================================

  async getContentStatistics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await contentService.getContentStatistics();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
};
