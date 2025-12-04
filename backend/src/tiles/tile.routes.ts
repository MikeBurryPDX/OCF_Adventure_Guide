import { Router } from 'express';
import { optionalAuth } from '../auth/auth.middleware';
import * as tileController from './tile.controller';

const tileRoutes = Router();

// Public endpoints
tileRoutes.get('/style.json', tileController.getStyle);
tileRoutes.get('/layers', optionalAuth, tileController.getLayers);

// Tile endpoints (with optional auth for access control)
tileRoutes.get('/:layer/:z/:x/:y.pbf', optionalAuth, tileController.getTile);
tileRoutes.get('/:layer/:z/:x/:y.mvt', optionalAuth, tileController.getTile);
tileRoutes.get('/:layer.json', optionalAuth, tileController.getTileJSON);

// Offline bundle creation (requires authentication)
tileRoutes.post('/offline/bundle', optionalAuth, tileController.createOfflineBundle);

export default tileRoutes;