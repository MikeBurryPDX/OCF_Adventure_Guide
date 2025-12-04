import { apiClient } from './api';
import {
  VendorApplication,
  CreateVendorApplicationInput,
  UpdateVendorApplicationInput,
  ReviewVendorApplicationInput,
  VendorProfile,
  VendorBooth,
  AssignBoothInput,
  VendorStats,
} from '../types/admin.types';

class AdminVendorsService {
  // ============================================================================
  // Vendor Application Methods
  // ============================================================================

  async getAllVendorApplications(params?: {
    status?: string;
    business_type?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ applications: VendorApplication[]; total: number }> {
    const response = await apiClient.get('/admin/vendors/applications', { params });
    return response.data.data;
  }

  async getVendorApplication(id: string): Promise<VendorApplication> {
    const response = await apiClient.get(`/admin/vendors/applications/${id}`);
    return response.data.data;
  }

  async createVendorApplication(data: CreateVendorApplicationInput): Promise<VendorApplication> {
    const response = await apiClient.post('/admin/vendors/applications', data);
    return response.data.data;
  }

  async updateVendorApplication(id: string, data: UpdateVendorApplicationInput): Promise<VendorApplication> {
    const response = await apiClient.put(`/admin/vendors/applications/${id}`, data);
    return response.data.data;
  }

  async reviewVendorApplication(id: string, review: ReviewVendorApplicationInput): Promise<VendorApplication> {
    const response = await apiClient.post(`/admin/vendors/applications/${id}/review`, review);
    return response.data.data;
  }

  async deleteVendorApplication(id: string): Promise<void> {
    await apiClient.delete(`/admin/vendors/applications/${id}`);
  }

  // ============================================================================
  // Vendor Profile Methods
  // ============================================================================

  async getAllVendorProfiles(params?: {
    business_type?: string;
    is_active?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{ profiles: VendorProfile[]; total: number }> {
    const response = await apiClient.get('/admin/vendors/profiles', { params });
    return response.data.data;
  }

  async getVendorProfile(id: string): Promise<VendorProfile> {
    const response = await apiClient.get(`/admin/vendors/profiles/${id}`);
    return response.data.data;
  }

  async updateVendorProfile(id: string, data: Partial<VendorProfile>): Promise<VendorProfile> {
    const response = await apiClient.put(`/admin/vendors/profiles/${id}`, data);
    return response.data.data;
  }

  async deleteVendorProfile(id: string): Promise<void> {
    await apiClient.delete(`/admin/vendors/profiles/${id}`);
  }

  // ============================================================================
  // Booth Assignment Methods
  // ============================================================================

  async assignBooth(data: AssignBoothInput): Promise<VendorBooth> {
    const response = await apiClient.post('/admin/vendors/booths/assign', data);
    return response.data.data;
  }

  async removeBooth(boothId: string): Promise<void> {
    await apiClient.delete(`/admin/vendors/booths/${boothId}`);
  }

  async getVendorBooths(vendorId: string): Promise<VendorBooth[]> {
    const response = await apiClient.get(`/admin/vendors/booths/vendor/${vendorId}`);
    return response.data.data;
  }

  // ============================================================================
  // Product Listing Methods
  // ============================================================================

  async getVendorProducts(vendorId: string): Promise<any[]> {
    const response = await apiClient.get(`/admin/vendors/products/${vendorId}`);
    return response.data.data;
  }

  async updateVendorProducts(vendorId: string, products: any[]): Promise<any[]> {
    const response = await apiClient.put(`/admin/vendors/products/${vendorId}`, { products });
    return response.data.data;
  }

  // ============================================================================
  // Statistics Methods
  // ============================================================================

  async getVendorStatistics(): Promise<VendorStats> {
    const response = await apiClient.get('/admin/vendors/statistics');
    return response.data.data;
  }
}

export default new AdminVendorsService();
