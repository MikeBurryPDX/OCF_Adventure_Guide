import knex from '../database/db';

export interface SearchOptions {
  query: string;
  types?: ('booth' | 'poi' | 'campsite' | 'parking')[];
  categories?: string[];
  location?: {
    lat: number;
    lng: number;
    radius?: number; // in meters
  };
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'distance' | 'name';
}

export interface SearchResult {
  id: string;
  type: 'booth' | 'poi' | 'campsite' | 'parking';
  name: string;
  description?: string;
  category?: string;
  subcategory?: string;
  location?: {
    lat: number;
    lng: number;
  };
  distance?: number; // in meters from search location
  relevance?: number; // search relevance score
  metadata?: any;
}

class SearchService {
  /**
   * Unified search across all entity types
   */
  async search(options: SearchOptions, userId?: string): Promise<{
    results: SearchResult[];
    total: number;
    hasMore: boolean;
  }> {
    const {
      query,
      types = ['booth', 'poi', 'campsite', 'parking'],
      categories,
      location,
      limit = 20,
      offset = 0,
      sortBy = 'relevance'
    } = options;

    const results: SearchResult[] = [];
    let queries: any[] = [];

    // Build search queries for each entity type
    if (types.includes('booth')) {
      queries.push(this.searchBooths(query, categories, location));
    }
    if (types.includes('poi')) {
      queries.push(this.searchPOIs(query, categories, location));
    }
    if (types.includes('campsite')) {
      queries.push(this.searchCampsites(query, location, userId));
    }
    if (types.includes('parking')) {
      queries.push(this.searchParking(query, location));
    }

    // Execute all queries in parallel
    const queryResults = await Promise.all(queries);

    // Combine and flatten results
    const allResults = queryResults.flat();

    // Sort results based on preference
    const sortedResults = this.sortResults(allResults, sortBy, location);

    // Apply pagination
    const paginatedResults = sortedResults.slice(offset, offset + limit);

    return {
      results: paginatedResults,
      total: sortedResults.length,
      hasMore: sortedResults.length > offset + limit
    };
  }

  /**
   * Search vendor booths
   */
  private async searchBooths(
    query: string,
    categories?: string[],
    location?: SearchOptions['location']
  ): Promise<SearchResult[]> {
    let queryBuilder = knex('booths')
      .select(
        'id',
        'name',
        'booth_number',
        'category',
        'subcategory',
        'description',
        knex.raw('ST_X(geometry::geometry) as lng'),
        knex.raw('ST_Y(geometry::geometry) as lat')
      )
      .where('is_active', true);

    // Apply text search
    if (query) {
      queryBuilder = queryBuilder.where(function() {
        this.whereILike('name', `%${query}%`)
          .orWhereILike('description', `%${query}%`)
          .orWhereILike('booth_number', `%${query}%`)
          .orWhereILike('category', `%${query}%`)
          .orWhereILike('subcategory', `%${query}%`);
      });
    }

    // Filter by categories
    if (categories && categories.length > 0) {
      queryBuilder = queryBuilder.whereIn('category', categories);
    }

    // Add distance calculation if location provided
    if (location) {
      queryBuilder = queryBuilder
        .select(
          knex.raw(
            `ST_Distance(
              geometry::geography,
              ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography
            ) as distance`,
            [location.lng, location.lat]
          )
        );

      // Filter by radius if specified
      if (location.radius) {
        queryBuilder = queryBuilder.whereRaw(
          `ST_DWithin(
            geometry::geography,
            ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
            ?
          )`,
          [location.lng, location.lat, location.radius]
        );
      }
    }

    const booths = await queryBuilder;

    return booths.map(booth => ({
      id: `booth_${booth.id}`,
      type: 'booth' as const,
      name: booth.name,
      description: booth.description,
      category: booth.category,
      subcategory: booth.subcategory,
      location: booth.lat && booth.lng ? {
        lat: booth.lat,
        lng: booth.lng
      } : undefined,
      distance: booth.distance,
      relevance: this.calculateRelevance(query, booth),
      metadata: {
        boothNumber: booth.booth_number
      }
    }));
  }

  /**
   * Search Points of Interest
   */
  private async searchPOIs(
    query: string,
    categories?: string[],
    location?: SearchOptions['location']
  ): Promise<SearchResult[]> {
    let queryBuilder = knex('pois')
      .select(
        'id',
        'name',
        'category',
        'subcategory',
        'description',
        knex.raw('ST_X(geometry::geometry) as lng'),
        knex.raw('ST_Y(geometry::geometry) as lat')
      )
      .where('is_active', true);

    // Apply text search
    if (query) {
      queryBuilder = queryBuilder.where(function() {
        this.whereILike('name', `%${query}%`)
          .orWhereILike('description', `%${query}%`)
          .orWhereILike('category', `%${query}%`)
          .orWhereILike('subcategory', `%${query}%`);
      });
    }

    // Filter by categories
    if (categories && categories.length > 0) {
      queryBuilder = queryBuilder.whereIn('category', categories);
    }

    // Add distance calculation if location provided
    if (location) {
      queryBuilder = queryBuilder
        .select(
          knex.raw(
            `ST_Distance(
              geometry::geography,
              ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography
            ) as distance`,
            [location.lng, location.lat]
          )
        );

      // Filter by radius if specified
      if (location.radius) {
        queryBuilder = queryBuilder.whereRaw(
          `ST_DWithin(
            geometry::geography,
            ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
            ?
          )`,
          [location.lng, location.lat, location.radius]
        );
      }
    }

    const pois = await queryBuilder;

    return pois.map(poi => ({
      id: `poi_${poi.id}`,
      type: 'poi' as const,
      name: poi.name,
      description: poi.description,
      category: poi.category,
      subcategory: poi.subcategory,
      location: poi.lat && poi.lng ? {
        lat: poi.lat,
        lng: poi.lng
      } : undefined,
      distance: poi.distance,
      relevance: this.calculateRelevance(query, poi)
    }));
  }

  /**
   * Search campsites
   */
  private async searchCampsites(
    query: string,
    location?: SearchOptions['location'],
    userId?: string
  ): Promise<SearchResult[]> {
    let queryBuilder = knex('parking_campsites')
      .select(
        'id',
        'name',
        'location_type',
        'capacity',
        'amenities',
        'privacy_level',
        knex.raw('ST_X(geometry::geometry) as lng'),
        knex.raw('ST_Y(geometry::geometry) as lat')
      )
      .whereIn('location_type', ['staff_campsite', 'public_campsite', 'vendor_campsite']);

    // Apply privacy filters based on user
    if (!userId) {
      // Guest users can only see public campsites
      queryBuilder = queryBuilder.where('privacy_level', 'public');
    }

    // Apply text search
    if (query) {
      queryBuilder = queryBuilder.where(function() {
        this.whereILike('name', `%${query}%`)
          .orWhereILike('location_type', `%${query}%`);
      });
    }

    // Add distance calculation if location provided
    if (location) {
      queryBuilder = queryBuilder
        .select(
          knex.raw(
            `ST_Distance(
              geometry::geography,
              ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography
            ) as distance`,
            [location.lng, location.lat]
          )
        );

      // Filter by radius if specified
      if (location.radius) {
        queryBuilder = queryBuilder.whereRaw(
          `ST_DWithin(
            geometry::geography,
            ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
            ?
          )`,
          [location.lng, location.lat, location.radius]
        );
      }
    }

    const campsites = await queryBuilder;

    return campsites.map(campsite => ({
      id: `campsite_${campsite.id}`,
      type: 'campsite' as const,
      name: campsite.name,
      category: campsite.location_type,
      location: campsite.lat && campsite.lng ? {
        lat: campsite.lat,
        lng: campsite.lng
      } : undefined,
      distance: campsite.distance,
      relevance: this.calculateRelevance(query, campsite),
      metadata: {
        capacity: campsite.capacity,
        amenities: campsite.amenities,
        privacyLevel: campsite.privacy_level
      }
    }));
  }

  /**
   * Search parking areas
   */
  private async searchParking(
    query: string,
    location?: SearchOptions['location']
  ): Promise<SearchResult[]> {
    let queryBuilder = knex('parking_campsites')
      .select(
        'id',
        'name',
        'location_type',
        'capacity',
        'current_occupancy',
        knex.raw('ST_X(geometry::geometry) as lng'),
        knex.raw('ST_Y(geometry::geometry) as lat')
      )
      .whereIn('location_type', ['parking', 'ada_parking', 'loading']);

    // Apply text search
    if (query) {
      queryBuilder = queryBuilder.where(function() {
        this.whereILike('name', `%${query}%`)
          .orWhereILike('location_type', `%${query}%`);
      });
    }

    // Add distance calculation if location provided
    if (location) {
      queryBuilder = queryBuilder
        .select(
          knex.raw(
            `ST_Distance(
              geometry::geography,
              ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography
            ) as distance`,
            [location.lng, location.lat]
          )
        );

      // Filter by radius if specified
      if (location.radius) {
        queryBuilder = queryBuilder.whereRaw(
          `ST_DWithin(
            geometry::geography,
            ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
            ?
          )`,
          [location.lng, location.lat, location.radius]
        );
      }
    }

    const parkingAreas = await queryBuilder;

    return parkingAreas.map(parking => ({
      id: `parking_${parking.id}`,
      type: 'parking' as const,
      name: parking.name,
      category: parking.location_type,
      location: parking.lat && parking.lng ? {
        lat: parking.lat,
        lng: parking.lng
      } : undefined,
      distance: parking.distance,
      relevance: this.calculateRelevance(query, parking),
      metadata: {
        capacity: parking.capacity,
        currentOccupancy: parking.current_occupancy,
        available: parking.capacity - parking.current_occupancy
      }
    }));
  }

  /**
   * Calculate relevance score for search results
   */
  private calculateRelevance(query: string, item: any): number {
    if (!query) return 1;

    const searchTerms = query.toLowerCase().split(' ');
    let score = 0;

    // Check name (highest weight)
    if (item.name) {
      const name = item.name.toLowerCase();
      searchTerms.forEach(term => {
        if (name.includes(term)) score += 10;
        if (name.startsWith(term)) score += 5;
      });
    }

    // Check category/subcategory (medium weight)
    if (item.category) {
      const category = item.category.toLowerCase();
      searchTerms.forEach(term => {
        if (category.includes(term)) score += 5;
      });
    }

    if (item.subcategory) {
      const subcategory = item.subcategory.toLowerCase();
      searchTerms.forEach(term => {
        if (subcategory.includes(term)) score += 5;
      });
    }

    // Check description (lower weight)
    if (item.description) {
      const description = item.description.toLowerCase();
      searchTerms.forEach(term => {
        if (description.includes(term)) score += 2;
      });
    }

    return score;
  }

  /**
   * Sort search results based on criteria
   */
  private sortResults(
    results: SearchResult[],
    sortBy: 'relevance' | 'distance' | 'name',
    location?: SearchOptions['location']
  ): SearchResult[] {
    return results.sort((a, b) => {
      switch (sortBy) {
        case 'relevance':
          return (b.relevance || 0) - (a.relevance || 0);

        case 'distance':
          if (!location) return 0;
          return (a.distance || Infinity) - (b.distance || Infinity);

        case 'name':
          return a.name.localeCompare(b.name);

        default:
          return 0;
      }
    });
  }

  /**
   * Get search suggestions based on partial query
   */
  async getSuggestions(query: string, limit: number = 5): Promise<string[]> {
    if (query.length < 2) return [];

    const [booths, pois] = await Promise.all([
      knex('booths')
        .select('name')
        .whereILike('name', `${query}%`)
        .where('is_active', true)
        .limit(limit),
      knex('pois')
        .select('name')
        .whereILike('name', `${query}%`)
        .where('is_active', true)
        .limit(limit)
    ]);

    const suggestions = [...booths, ...pois]
      .map(item => item.name)
      .filter((name, index, array) => array.indexOf(name) === index) // Remove duplicates
      .slice(0, limit);

    return suggestions;
  }
}

export default new SearchService();