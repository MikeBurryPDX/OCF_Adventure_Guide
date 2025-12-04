import db from '../../database/db';
import {
  ContentItem,
  CreateContentItemInput,
  UpdateContentItemInput,
  ContentItemQueryParams,
  POI,
  CreatePOIInput,
  UpdatePOIInput,
  POIQueryParams
} from './content.types';

export const contentService = {
  // ============================================================================
  // Content Items (Announcements, FAQs, Pages)
  // ============================================================================

  async getAllContentItems(params?: ContentItemQueryParams): Promise<ContentItem[]> {
    let query = db('content_items').select('*');

    if (params?.type) {
      query = query.where('type', params.type);
    }

    if (params?.category) {
      query = query.where('category', params.category);
    }

    if (params?.is_published !== undefined) {
      query = query.where('is_published', params.is_published);
    }

    if (params?.is_featured !== undefined) {
      query = query.where('is_featured', params.is_featured);
    }

    if (params?.is_pinned !== undefined) {
      query = query.where('is_pinned', params.is_pinned);
    }

    if (params?.search) {
      query = query.where(function() {
        this.where('title', 'ilike', `%${params.search}%`)
          .orWhere('content', 'ilike', `%${params.search}%`)
          .orWhere('excerpt', 'ilike', `%${params.search}%`);
      });
    }

    const limit = params?.limit || 100;
    const offset = params?.offset || 0;

    return query
      .orderBy('is_pinned', 'desc')
      .orderBy('priority', 'desc')
      .orderBy('published_at', 'desc')
      .limit(limit)
      .offset(offset);
  },

  async getContentItemById(id: string): Promise<ContentItem | undefined> {
    return db('content_items')
      .where('id', id)
      .first();
  },

  async getContentItemBySlug(slug: string): Promise<ContentItem | undefined> {
    return db('content_items')
      .where('slug', slug)
      .where('is_published', true)
      .first();
  },

  generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  },

  async createContentItem(data: CreateContentItemInput, userId: string): Promise<ContentItem> {
    // Generate slug if not provided
    const slug = data.slug || this.generateSlug(data.title);

    // Check if slug already exists
    const existing = await db('content_items')
      .where('slug', slug)
      .first();

    if (existing) {
      throw new Error('A content item with this slug already exists');
    }

    const [item] = await db('content_items')
      .insert({
        ...data,
        slug,
        is_published: false,
        is_featured: data.is_featured ?? false,
        is_pinned: data.is_pinned ?? false,
        priority: data.priority ?? 0,
        view_count: 0,
        allow_comments: data.allow_comments ?? false,
        created_by: userId,
        created_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    return item;
  },

  async updateContentItem(id: string, data: UpdateContentItemInput, userId: string): Promise<ContentItem> {
    const existing = await this.getContentItemById(id);
    if (!existing) {
      throw new Error('Content item not found');
    }

    // If updating slug, check for uniqueness
    if (data.slug && data.slug !== existing.slug) {
      const duplicate = await db('content_items')
        .where('slug', data.slug)
        .whereNot('id', id)
        .first();

      if (duplicate) {
        throw new Error('A content item with this slug already exists');
      }
    }

    const [updated] = await db('content_items')
      .where('id', id)
      .update({
        ...data,
        updated_by: userId,
        updated_at: new Date()
      })
      .returning('*');

    return updated;
  },

  async publishContentItem(id: string, userId: string): Promise<ContentItem> {
    return this.updateContentItem(
      id,
      {
        is_published: true,
        published_at: new Date()
      },
      userId
    );
  },

  async unpublishContentItem(id: string, userId: string): Promise<ContentItem> {
    return this.updateContentItem(
      id,
      {
        is_published: false
      },
      userId
    );
  },

  async deleteContentItem(id: string): Promise<void> {
    await db('content_items')
      .where('id', id)
      .delete();
  },

  async incrementViewCount(id: string): Promise<void> {
    await db('content_items')
      .where('id', id)
      .increment('view_count', 1);
  },

  // ============================================================================
  // Announcements
  // ============================================================================

  async getAllAnnouncements(params?: ContentItemQueryParams): Promise<ContentItem[]> {
    return this.getAllContentItems({
      ...params,
      type: 'announcement'
    });
  },

  async getActiveAnnouncements(): Promise<ContentItem[]> {
    const now = new Date();

    return db('content_items')
      .where('type', 'announcement')
      .where('is_published', true)
      .where(function() {
        this.whereNull('expires_at').orWhere('expires_at', '>', now);
      })
      .orderBy('is_pinned', 'desc')
      .orderBy('priority', 'desc')
      .orderBy('published_at', 'desc');
  },

  // ============================================================================
  // FAQs
  // ============================================================================

  async getAllFAQs(params?: ContentItemQueryParams): Promise<ContentItem[]> {
    return this.getAllContentItems({
      ...params,
      type: 'faq'
    });
  },

  async getFAQsByCategory(category: string): Promise<ContentItem[]> {
    return db('content_items')
      .where('type', 'faq')
      .where('category', category)
      .where('is_published', true)
      .orderBy('priority', 'desc')
      .orderBy('title', 'asc');
  },

  // ============================================================================
  // Pages
  // ============================================================================

  async getAllPages(params?: ContentItemQueryParams): Promise<ContentItem[]> {
    return this.getAllContentItems({
      ...params,
      type: 'page'
    });
  },

  // ============================================================================
  // POIs (Points of Interest)
  // ============================================================================

  async getAllPOIs(params?: POIQueryParams): Promise<POI[]> {
    let query = db('pois').select('*');

    if (params?.category) {
      query = query.where('category', params.category);
    }

    if (params?.type) {
      query = query.where('type', params.type);
    }

    if (params?.is_active !== undefined) {
      query = query.where('is_active', params.is_active);
    }

    if (params?.is_featured !== undefined) {
      query = query.where('is_featured', params.is_featured);
    }

    if (params?.visibility) {
      query = query.where('visibility', params.visibility);
    }

    if (params?.search) {
      query = query.where(function() {
        this.where('name', 'ilike', `%${params.search}%`)
          .orWhere('description', 'ilike', `%${params.search}%`);
      });
    }

    const limit = params?.limit || 100;
    const offset = params?.offset || 0;

    return query
      .orderBy('is_featured', 'desc')
      .orderBy('name', 'asc')
      .limit(limit)
      .offset(offset);
  },

  async getPOIById(id: string): Promise<POI | undefined> {
    return db('pois')
      .where('id', id)
      .first();
  },

  async createPOI(data: CreatePOIInput): Promise<POI> {
    const [poi] = await db('pois')
      .insert({
        ...data,
        is_active: true,
        is_featured: data.is_featured ?? false,
        visibility: data.visibility ?? 'public',
        rating: 0,
        review_count: 0,
        created_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    return poi;
  },

  async updatePOI(id: string, data: UpdatePOIInput): Promise<POI> {
    const existing = await this.getPOIById(id);
    if (!existing) {
      throw new Error('POI not found');
    }

    const [updated] = await db('pois')
      .where('id', id)
      .update({
        ...data,
        updated_at: new Date()
      })
      .returning('*');

    return updated;
  },

  async deletePOI(id: string): Promise<void> {
    await db('pois')
      .where('id', id)
      .delete();
  },

  async getPOIsByCategory(category: string): Promise<POI[]> {
    return db('pois')
      .where('category', category)
      .where('is_active', true)
      .orderBy('name', 'asc');
  },

  async getPOIsNearLocation(latitude: number, longitude: number, radiusMeters: number): Promise<POI[]> {
    // This requires PostGIS extension
    // For now, return all POIs (implement proper geospatial query when PostGIS is available)
    return db('pois')
      .where('is_active', true)
      .orderBy('name', 'asc');
  },

  // ============================================================================
  // Statistics
  // ============================================================================

  async getContentStatistics(): Promise<any> {
    const [
      totalContent,
      publishedContent,
      announcements,
      faqs,
      pages,
      pois
    ] = await Promise.all([
      db('content_items').count('* as count').first(),
      db('content_items').where('is_published', true).count('* as count').first(),
      db('content_items').where('type', 'announcement').count('* as count').first(),
      db('content_items').where('type', 'faq').count('* as count').first(),
      db('content_items').where('type', 'page').count('* as count').first(),
      db('pois').where('is_active', true).count('* as count').first()
    ]);

    return {
      total_content: Number(totalContent?.count || 0),
      published_content: Number(publishedContent?.count || 0),
      total_announcements: Number(announcements?.count || 0),
      total_faqs: Number(faqs?.count || 0),
      total_pages: Number(pages?.count || 0),
      total_pois: Number(pois?.count || 0)
    };
  }
};
