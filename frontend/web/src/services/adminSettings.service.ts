import { apiClient } from './api';
import {
  TeamCategory,
  CreateTeamCategoryInput,
  UpdateTeamCategoryInput,
  SystemSetting,
  CreateSystemSettingInput,
  UpdateSystemSettingInput,
  FeatureFlag,
  CreateFeatureFlagInput,
  UpdateFeatureFlagInput,
} from '../types/admin.types';

class AdminSettingsService {
  // ============================================================================
  // Team Category Methods
  // ============================================================================

  async getAllTeamCategories(): Promise<TeamCategory[]> {
    const response = await apiClient.get('/admin/settings/categories');
    return response.data.data;
  }

  async getTeamCategory(id: string): Promise<TeamCategory> {
    const response = await apiClient.get(`/admin/settings/categories/${id}`);
    return response.data.data;
  }

  async createTeamCategory(data: CreateTeamCategoryInput): Promise<TeamCategory> {
    const response = await apiClient.post('/admin/settings/categories', data);
    return response.data.data;
  }

  async updateTeamCategory(id: string, data: UpdateTeamCategoryInput): Promise<TeamCategory> {
    const response = await apiClient.put(`/admin/settings/categories/${id}`, data);
    return response.data.data;
  }

  async deleteTeamCategory(id: string): Promise<void> {
    await apiClient.delete(`/admin/settings/categories/${id}`);
  }

  // ============================================================================
  // System Settings Methods
  // ============================================================================

  async getAllSystemSettings(params?: { category?: string }): Promise<SystemSetting[]> {
    const response = await apiClient.get('/admin/settings/system', { params });
    return response.data.data;
  }

  async getSystemSetting(key: string): Promise<SystemSetting> {
    const response = await apiClient.get(`/admin/settings/system/${key}`);
    return response.data.data;
  }

  async getSystemSettingValue(key: string): Promise<any> {
    const response = await apiClient.get(`/admin/settings/system/${key}/value`);
    return response.data.data;
  }

  async createSystemSetting(data: CreateSystemSettingInput): Promise<SystemSetting> {
    const response = await apiClient.post('/admin/settings/system', data);
    return response.data.data;
  }

  async updateSystemSetting(key: string, data: UpdateSystemSettingInput): Promise<SystemSetting> {
    const response = await apiClient.put(`/admin/settings/system/${key}`, data);
    return response.data.data;
  }

  async deleteSystemSetting(key: string): Promise<void> {
    await apiClient.delete(`/admin/settings/system/${key}`);
  }

  // ============================================================================
  // Feature Flag Methods
  // ============================================================================

  async getAllFeatureFlags(params?: { is_enabled?: boolean; environment?: string }): Promise<FeatureFlag[]> {
    const response = await apiClient.get('/admin/settings/features', { params });
    return response.data.data;
  }

  async getFeatureFlag(key: string): Promise<FeatureFlag> {
    const response = await apiClient.get(`/admin/settings/features/${key}`);
    return response.data.data;
  }

  async checkFeatureEnabled(key: string): Promise<boolean> {
    const response = await apiClient.get(`/admin/settings/features/${key}/check`);
    return response.data.data.enabled;
  }

  async createFeatureFlag(data: CreateFeatureFlagInput): Promise<FeatureFlag> {
    const response = await apiClient.post('/admin/settings/features', data);
    return response.data.data;
  }

  async updateFeatureFlag(key: string, data: UpdateFeatureFlagInput): Promise<FeatureFlag> {
    const response = await apiClient.put(`/admin/settings/features/${key}`, data);
    return response.data.data;
  }

  async toggleFeatureFlag(key: string): Promise<FeatureFlag> {
    const response = await apiClient.post(`/admin/settings/features/${key}/toggle`);
    return response.data.data;
  }

  async deleteFeatureFlag(key: string): Promise<void> {
    await apiClient.delete(`/admin/settings/features/${key}`);
  }
}

export default new AdminSettingsService();
