import { Request, Response, NextFunction } from 'express';
import searchService, { SearchOptions } from './search.service';

/**
 * Unified search endpoint
 */
export async function search(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user?.id;

    // Parse search options from query parameters
    const options: SearchOptions = {
      query: req.query.q as string || '',
      types: req.query.types ? (req.query.types as string).split(',') as any : undefined,
      categories: req.query.categories ? (req.query.categories as string).split(',') : undefined,
      limit: parseInt(req.query.limit as string || '20'),
      offset: parseInt(req.query.offset as string || '0'),
      sortBy: req.query.sortBy as any || 'relevance'
    };

    // Parse location if provided
    if (req.query.lat && req.query.lng) {
      options.location = {
        lat: parseFloat(req.query.lat as string),
        lng: parseFloat(req.query.lng as string),
        radius: req.query.radius ? parseFloat(req.query.radius as string) : undefined
      };
    }

    // Validate options
    if (options.limit && options.limit > 100) {
      res.status(400).json({
        success: false,
        error: 'Limit cannot exceed 100'
      });
      return;
    }

    if (options.location && (isNaN(options.location.lat) || isNaN(options.location.lng))) {
      res.status(400).json({
        success: false,
        error: 'Invalid location coordinates'
      });
      return;
    }

    // Perform search
    const results = await searchService.search(options, userId);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get search suggestions for autocomplete
 */
export async function suggestions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query.q as string || '';
    const limit = parseInt(req.query.limit as string || '5');

    if (query.length < 2) {
      res.json({
        success: true,
        data: []
      });
      return;
    }

    if (limit > 20) {
      res.status(400).json({
        success: false,
        error: 'Limit cannot exceed 20'
      });
      return;
    }

    const suggestions = await searchService.getSuggestions(query, limit);

    res.json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Search vendors/booths specifically
 */
export async function searchVendors(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;

    const options: SearchOptions = {
      query: req.query.q as string || '',
      types: ['booth'],
      categories: req.query.categories ? (req.query.categories as string).split(',') : undefined,
      limit: parseInt(req.query.limit as string || '20'),
      offset: parseInt(req.query.offset as string || '0'),
      sortBy: req.query.sortBy as any || 'relevance'
    };

    // Parse location if provided
    if (req.query.lat && req.query.lng) {
      options.location = {
        lat: parseFloat(req.query.lat as string),
        lng: parseFloat(req.query.lng as string),
        radius: req.query.radius ? parseFloat(req.query.radius as string) : undefined
      };
    }

    const results = await searchService.search(options, userId);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Search POIs specifically
 */
export async function searchPOIs(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;

    const options: SearchOptions = {
      query: req.query.q as string || '',
      types: ['poi'],
      categories: req.query.categories ? (req.query.categories as string).split(',') : undefined,
      limit: parseInt(req.query.limit as string || '20'),
      offset: parseInt(req.query.offset as string || '0'),
      sortBy: req.query.sortBy as any || 'relevance'
    };

    // Parse location if provided
    if (req.query.lat && req.query.lng) {
      options.location = {
        lat: parseFloat(req.query.lat as string),
        lng: parseFloat(req.query.lng as string),
        radius: req.query.radius ? parseFloat(req.query.radius as string) : undefined
      };
    }

    const results = await searchService.search(options, userId);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Search campsites specifically
 */
export async function searchCampsites(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;

    const options: SearchOptions = {
      query: req.query.q as string || '',
      types: ['campsite'],
      limit: parseInt(req.query.limit as string || '20'),
      offset: parseInt(req.query.offset as string || '0'),
      sortBy: req.query.sortBy as any || 'relevance'
    };

    // Parse location if provided
    if (req.query.lat && req.query.lng) {
      options.location = {
        lat: parseFloat(req.query.lat as string),
        lng: parseFloat(req.query.lng as string),
        radius: req.query.radius ? parseFloat(req.query.radius as string) : undefined
      };
    }

    const results = await searchService.search(options, userId);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Find nearest items to a location
 */
export async function findNearest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user?.id;
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const types = req.query.types ? (req.query.types as string).split(',') as any : undefined;
    const limit = parseInt(req.query.limit as string || '10');

    if (isNaN(lat) || isNaN(lng)) {
      res.status(400).json({
        success: false,
        error: 'Valid latitude and longitude are required'
      });
      return;
    }

    const options: SearchOptions = {
      query: '',
      types,
      location: {
        lat,
        lng,
        radius: 5000 // 5km default radius for nearest search
      },
      limit,
      offset: 0,
      sortBy: 'distance'
    };

    const results = await searchService.search(options, userId);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
}