import { Router } from 'express';
import { vendorsController } from './vendors.controller';
import { authenticate } from '../../auth/auth.middleware';
import { requireAdmin } from '../admin.middleware';

const router = Router();

// All vendor admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// ============================================================================
// Vendor Application Routes
// ============================================================================

router.get('/applications', vendorsController.getAllVendorApplications);
router.get('/applications/:id', vendorsController.getVendorApplication);
router.post('/applications', vendorsController.createVendorApplication);
router.put('/applications/:id', vendorsController.updateVendorApplication);
router.post('/applications/:id/review', vendorsController.reviewVendorApplication);
router.delete('/applications/:id', vendorsController.deleteVendorApplication);

// ============================================================================
// Vendor Profile Routes
// ============================================================================

router.get('/profiles', vendorsController.getAllVendorProfiles);
router.get('/profiles/:id', vendorsController.getVendorProfile);
router.put('/profiles/:id', vendorsController.updateVendorProfile);
router.delete('/profiles/:id', vendorsController.deleteVendorProfile);

// ============================================================================
// Booth Assignment Routes
// ============================================================================

router.post('/booths/assign', vendorsController.assignBooth);
router.delete('/booths/:boothId', vendorsController.removeBooth);
router.get('/booths/vendor/:vendorId', vendorsController.getVendorBooths);

// ============================================================================
// Product Listing Routes
// ============================================================================

router.get('/products/:vendorId', vendorsController.getVendorProducts);
router.put('/products/:vendorId', vendorsController.updateVendorProducts);

// ============================================================================
// Statistics Routes
// ============================================================================

router.get('/statistics', vendorsController.getVendorStatistics);

export default router;
