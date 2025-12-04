import { Router } from 'express';
import { contentController } from './content.controller';
import { authenticate } from '../../auth/auth.middleware';
import { requireAdmin } from '../admin.middleware';

const router = Router();

// All content admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// ============================================================================
// Content Item Routes
// ============================================================================

router.get('/items', contentController.getAllContentItems);
router.get('/items/:id', contentController.getContentItem);
router.get('/items/slug/:slug', contentController.getContentItemBySlug);
router.post('/items', contentController.createContentItem);
router.put('/items/:id', contentController.updateContentItem);
router.post('/items/:id/publish', contentController.publishContentItem);
router.post('/items/:id/unpublish', contentController.unpublishContentItem);
router.delete('/items/:id', contentController.deleteContentItem);

// ============================================================================
// Announcement Routes
// ============================================================================

router.get('/announcements', contentController.getAllAnnouncements);
router.get('/announcements/active', contentController.getActiveAnnouncements);

// ============================================================================
// FAQ Routes
// ============================================================================

router.get('/faqs', contentController.getAllFAQs);
router.get('/faqs/category/:category', contentController.getFAQsByCategory);

// ============================================================================
// Page Routes
// ============================================================================

router.get('/pages', contentController.getAllPages);

// ============================================================================
// POI Routes
// ============================================================================

router.get('/pois', contentController.getAllPOIs);
router.get('/pois/:id', contentController.getPOI);
router.get('/pois/category/:category', contentController.getPOIsByCategory);
router.post('/pois', contentController.createPOI);
router.put('/pois/:id', contentController.updatePOI);
router.delete('/pois/:id', contentController.deletePOI);

// ============================================================================
// Statistics Routes
// ============================================================================

router.get('/statistics', contentController.getContentStatistics);

export default router;
