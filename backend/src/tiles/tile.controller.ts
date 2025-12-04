import { Request, Response, NextFunction } from 'express';
import tileService from './tile.service';

/**
 * Get a vector tile
 */
export async function getTile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { layer, z, x, y } = req.params;

    // Parse tile coordinates
    const zoom = parseInt(z, 10);
    const tileX = parseInt(x, 10);
    const tileY = parseInt(y.replace('.pbf', '').replace('.mvt', ''), 10);

    // Validate parameters
    if (isNaN(zoom) || isNaN(tileX) || isNaN(tileY)) {
      res.status(400).json({
        success: false,
        error: 'Invalid tile coordinates'
      });
      return;
    }

    // Get tile from service
    const tile = await tileService.getTile({
      z: zoom,
      x: tileX,
      y: tileY,
      layer
    });

    if (!tile) {
      // Return empty tile (valid response for areas with no data)
      res.status(204).end();
      return;
    }

    // Set appropriate headers for vector tiles
    res.setHeader('Content-Type', 'application/x-protobuf');
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Cache tiles for 1 hour in development, 1 day in production
    const cacheTime = process.env.NODE_ENV === 'production' ? 86400 : 3600;
    res.setHeader('Cache-Control', `public, max-age=${cacheTime}`);

    // Compress and send tile
    const zlib = require('zlib');
    zlib.gzip(tile, (err: Error | null, compressed: Buffer): void => {
      if (err) {
        console.error('Error compressing tile:', err);
        res.status(500).end();
        return;
      }
      res.send(compressed);
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get tile metadata (TileJSON)
 */
export async function getTileJSON(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { layer } = req.params;

    const metadata = await tileService.getTileMetadata(layer);

    if (!metadata) {
      res.status(404).json({
        success: false,
        error: 'Layer not found'
      });
      return;
    }

    // Add tile URL template
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    metadata.tiles = [`${baseUrl}/api/tiles/${layer}/{z}/{x}/{y}.pbf`];

    res.json(metadata);
  } catch (error) {
    next(error);
  }
}

/**
 * Get map style JSON for MapLibre GL
 */
export async function getStyle(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const style = await tileService.generateStyle();

    // Update URLs to use current host
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Update source URLs
    Object.keys(style.sources).forEach(key => {
      const source = style.sources[key];
      if (source.tiles) {
        source.tiles = source.tiles.map((url: string) =>
          url.replace('http://localhost:4000', baseUrl)
        );
      }
    });

    res.json(style);
  } catch (error) {
    next(error);
  }
}

/**
 * Get available tile layers
 */
export async function getLayers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const layers = [
      {
        id: 'base',
        name: 'Base Map',
        type: 'raster',
        description: 'Base map layer with terrain and paths',
        minzoom: 0,
        maxzoom: 20,
        public: true
      },
      {
        id: 'booths',
        name: 'Vendor Booths',
        type: 'vector',
        description: 'Vendor booth locations and information',
        minzoom: 10,
        maxzoom: 20,
        public: true
      },
      {
        id: 'parking',
        name: 'Parking Areas',
        type: 'vector',
        description: 'Parking lots and loading zones',
        minzoom: 10,
        maxzoom: 20,
        public: true
      },
      {
        id: 'campsites',
        name: 'Campsites',
        type: 'vector',
        description: 'Staff and public camping areas',
        minzoom: 10,
        maxzoom: 20,
        public: false,
        requiredRole: 'staff'
      },
      {
        id: 'pois',
        name: 'Points of Interest',
        type: 'vector',
        description: 'Stages, restrooms, medical stations, etc.',
        minzoom: 10,
        maxzoom: 20,
        public: true
      },
      {
        id: 'emergency',
        name: 'Emergency Routes',
        type: 'vector',
        description: 'Emergency access routes and evacuation paths',
        minzoom: 10,
        maxzoom: 20,
        public: false,
        requiredRole: 'staff',
        staffTypes: ['security', 'medical']
      }
    ];

    // Filter layers based on user role
    const userRole = (req as any).user?.role;
    const userStaffType = (req as any).user?.staff_type;

    const accessibleLayers = layers.filter(layer => {
      if (layer.public) return true;
      if (!userRole) return false;

      // Check role hierarchy
      const roles = ['guest', 'visitor', 'staff', 'lead', 'admin', 'developer'];
      const requiredRoleIndex = roles.indexOf(layer.requiredRole || 'guest');
      const userRoleIndex = roles.indexOf(userRole);

      if (userRoleIndex < requiredRoleIndex) return false;

      // Check staff type if specified
      if (layer.staffTypes && !layer.staffTypes.includes(userStaffType)) {
        return false;
      }

      return true;
    });

    res.json({
      success: true,
      layers: accessibleLayers
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create or update offline tile bundle
 */
export async function createOfflineBundle(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { layers, bounds, minZoom, maxZoom } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    // Validate parameters
    if (!layers || !Array.isArray(layers) || layers.length === 0) {
      res.status(400).json({
        success: false,
        error: 'Layers array is required'
      });
      return;
    }

    if (!bounds || bounds.length !== 4) {
      res.status(400).json({
        success: false,
        error: 'Bounds array with 4 coordinates is required'
      });
      return;
    }

    const zMin = minZoom || 10;
    const zMax = maxZoom || 16;

    if (zMin < 0 || zMax > 20 || zMin > zMax) {
      res.status(400).json({
        success: false,
        error: 'Invalid zoom range'
      });
      return;
    }

    // Calculate approximate tile count
    let tileCount = 0;
    for (let z = zMin; z <= zMax; z++) {
      const tilesPerSide = Math.pow(2, z);
      const minX = Math.floor((bounds[0] + 180) / 360 * tilesPerSide);
      const maxX = Math.floor((bounds[2] + 180) / 360 * tilesPerSide);
      const minY = Math.floor((1 - Math.log(Math.tan(bounds[3] * Math.PI / 180) + 1 / Math.cos(bounds[3] * Math.PI / 180)) / Math.PI) / 2 * tilesPerSide);
      const maxY = Math.floor((1 - Math.log(Math.tan(bounds[1] * Math.PI / 180) + 1 / Math.cos(bounds[1] * Math.PI / 180)) / Math.PI) / 2 * tilesPerSide);

      tileCount += (maxX - minX + 1) * (maxY - minY + 1);
    }

    // Limit tile count to prevent abuse
    const maxTiles = 10000;
    if (tileCount > maxTiles) {
      res.status(400).json({
        success: false,
        error: `Too many tiles requested (${tileCount}). Maximum is ${maxTiles}.`
      });
      return;
    }

    // TODO: Implement actual tile bundle generation
    // This would involve:
    // 1. Creating a job queue entry
    // 2. Processing tiles in background
    // 3. Creating MBTiles or PMTiles bundle
    // 4. Uploading to S3
    // 5. Sending notification when ready

    res.json({
      success: true,
      bundleId: `bundle_${userId}_${Date.now()}`,
      estimatedTiles: tileCount,
      status: 'queued',
      message: 'Offline bundle generation has been queued. You will receive a notification when it is ready.'
    });
  } catch (error) {
    next(error);
  }
}