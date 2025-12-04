import { apiClient } from './api';
import {
  ContentItem,
  CreateContentItemInput,
  UpdateContentItemInput,
  POI,
  CreatePOIInput,
  UpdatePOIInput,
  ContentStatistics,
} from '../types/admin.types';

class AdminContentService {
  // ============================================================================
  // Content Item Methods
  // ============================================================================

  async getAllContentItems(params?: {
    type?: string;
    status?: string;
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ items: ContentItem[]; total: number }> {
    const response = await apiClient.get('/admin/content/items', { params });
    return response.data.data;
  }

  async getContentItem(id: string): Promise<ContentItem> {
    const response = await apiClient.get(`/admin/content/items/${id}`);
    return response.data.data;
  }

  async getContentItemBySlug(slug: string): Promise<ContentItem> {
    const response = await apiClient.get(`/admin/content/items/slug/${slug}`);
    return response.data.data;
  }

  async createContentItem(data: CreateContentItemInput): Promise<ContentItem> {
    const response = await apiClient.post('/admin/content/items', data);
    return response.data.data;
  }

  async updateContentItem(id: string, data: UpdateContentItemInput): Promise<ContentItem> {
    const response = await apiClient.put(`/admin/content/items/${id}`, data);
    return response.data.data;
  }

  async publishContentItem(id: string): Promise<ContentItem> {
    const response = await apiClient.post(`/admin/content/items/${id}/publish`);
    return response.data.data;
  }

  async unpublishContentItem(id: string): Promise<ContentItem> {
    const response = await apiClient.post(`/admin/content/items/${id}/unpublish`);
    return response.data.data;
  }

  async deleteContentItem(id: string): Promise<void> {
    await apiClient.delete(`/admin/content/items/${id}`);
  }

  // ============================================================================
  // Announcement Methods
  // ============================================================================

  async getAllAnnouncements(params?: {
    status?: string;
    target_roles?: string[];
  }): Promise<ContentItem[]> {
    const response = await apiClient.get('/admin/content/announcements', { params });
    return response.data.data;
  }

  async getActiveAnnouncements(): Promise<ContentItem[]> {
    const response = await apiClient.get('/admin/content/announcements/active');
    return response.data.data;
  }

  // ============================================================================
  // FAQ Methods
  // ============================================================================

  async getAllFAQs(params?: { category?: string }): Promise<ContentItem[]> {
    const response = await apiClient.get('/admin/content/faqs', { params });
    return response.data.data;
  }

  async getFAQsByCategory(category: string): Promise<ContentItem[]> {
    const response = await apiClient.get(`/admin/content/faqs/category/${category}`);
    return response.data.data;
  }

  // ============================================================================
  // Page Methods
  // ============================================================================

  async getAllPages(): Promise<ContentItem[]> {
    const response = await apiClient.get('/admin/content/pages');
    return response.data.data;
  }

  // ============================================================================
  // POI Methods
  // ============================================================================

  async getAllPOIs(params?: {
    category?: string;
    is_active?: boolean;
  }): Promise<POI[]> {
    const response = await apiClient.get('/admin/content/pois', { params });
    return response.data.data;
  }

  async getPOI(id: string): Promise<POI> {
    const response = await apiClient.get(`/admin/content/pois/${id}`);
    return response.data.data;
  }

  async getPOIsByCategory(category: string): Promise<POI[]> {
    const response = await apiClient.get(`/admin/content/pois/category/${category}`);
    return response.data.data;
  }

  async createPOI(data: CreatePOIInput): Promise<POI> {
    const response = await apiClient.post('/admin/content/pois', data);
    return response.data.data;
  }

  async updatePOI(id: string, data: UpdatePOIInput): Promise<POI> {
    const response = await apiClient.put(`/admin/content/pois/${id}`, data);
    return response.data.data;
  }

  async deletePOI(id: string): Promise<void> {
    await apiClient.delete(`/admin/content/pois/${id}`);
  }

  // ============================================================================
  // Statistics Methods
  // ============================================================================

  async getContentStatistics(): Promise<ContentStatistics> {
    const response = await apiClient.get('/admin/content/statistics');
    return response.data.data;
  }
}

export default new AdminContentService();
