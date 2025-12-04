import { Router } from 'express';
import { optionalAuth } from '../auth/auth.middleware';
import * as searchController from './search.controller';

const searchRoutes = Router();

// General search endpoints
searchRoutes.get('/', optionalAuth, searchController.search);
searchRoutes.get('/suggestions', searchController.suggestions);

// Type-specific search endpoints
searchRoutes.get('/vendors', optionalAuth, searchController.searchVendors);
searchRoutes.get('/pois', optionalAuth, searchController.searchPOIs);
searchRoutes.get('/campsites', optionalAuth, searchController.searchCampsites);

// Location-based search
searchRoutes.get('/nearest', optionalAuth, searchController.findNearest);

export default searchRoutes;