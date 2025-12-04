import { apiClient } from './api';
import {
  SecurityLog,
  SecurityIncident,
  CreateSecurityIncidentInput,
  UpdateSecurityIncidentInput,
  ActiveSession,
  SecurityStats,
} from '../types/admin.types';

class AdminSecurityService {
  // ============================================================================
  // Security Log Methods
  // ============================================================================

  async getSecurityLogs(params?: {
    user_id?: string;
    event_type?: string;
    severity?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ logs: SecurityLog[]; total: number }> {
    const response = await apiClient.get('/admin/security/logs', { params });
    return response.data.data;
  }

  async getSecurityLog(id: string): Promise<SecurityLog> {
    const response = await apiClient.get(`/admin/security/logs/${id}`);
    return response.data.data;
  }

  async getUserSecurityHistory(userId: string, params?: {
    start_date?: string;
    end_date?: string;
    limit?: number;
  }): Promise<SecurityLog[]> {
    const response = await apiClient.get(`/admin/security/logs/user/${userId}`, { params });
    return response.data.data;
  }

  async getSuspiciousIps(params?: { threshold?: number }): Promise<any[]> {
    const response = await apiClient.get('/admin/security/suspicious-ips', { params });
    return response.data.data;
  }

  // ============================================================================
  // Security Incident Methods
  // ============================================================================

  async getSecurityIncidents(params?: {
    status?: string;
    severity?: string;
    assigned_to?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ incidents: SecurityIncident[]; total: number }> {
    const response = await apiClient.get('/admin/security/incidents', { params });
    return response.data.data;
  }

  async getSecurityIncident(id: string): Promise<SecurityIncident> {
    const response = await apiClient.get(`/admin/security/incidents/${id}`);
    return response.data.data;
  }

  async createSecurityIncident(data: CreateSecurityIncidentInput): Promise<SecurityIncident> {
    const response = await apiClient.post('/admin/security/incidents', data);
    return response.data.data;
  }

  async updateSecurityIncident(id: string, data: UpdateSecurityIncidentInput): Promise<SecurityIncident> {
    const response = await apiClient.put(`/admin/security/incidents/${id}`, data);
    return response.data.data;
  }

  async assignSecurityIncident(id: string, userId: string): Promise<SecurityIncident> {
    const response = await apiClient.post(`/admin/security/incidents/${id}/assign`, { user_id: userId });
    return response.data.data;
  }

  async resolveSecurityIncident(id: string, resolutionNotes?: string): Promise<SecurityIncident> {
    const response = await apiClient.post(`/admin/security/incidents/${id}/resolve`, { resolution_notes: resolutionNotes });
    return response.data.data;
  }

  async deleteSecurityIncident(id: string): Promise<void> {
    await apiClient.delete(`/admin/security/incidents/${id}`);
  }

  // ============================================================================
  // Session Management Methods
  // ============================================================================

  async getActiveSessions(params?: {
    user_id?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ sessions: ActiveSession[]; total: number }> {
    const response = await apiClient.get('/admin/security/sessions', { params });
    return response.data.data;
  }

  async revokeSession(sessionId: string): Promise<void> {
    await apiClient.delete(`/admin/security/sessions/${sessionId}`);
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await apiClient.delete(`/admin/security/sessions/user/${userId}`);
  }

  // ============================================================================
  // Security Statistics Methods
  // ============================================================================

  async getSecurityStats(): Promise<SecurityStats> {
    const response = await apiClient.get('/admin/security/stats');
    return response.data.data;
  }

  // ============================================================================
  // Account Security Action Methods
  // ============================================================================

  async lockUserAccount(userId: string, reason?: string): Promise<void> {
    await apiClient.post(`/admin/security/accounts/${userId}/lock`, { reason });
  }

  async unlockUserAccount(userId: string): Promise<void> {
    await apiClient.post(`/admin/security/accounts/${userId}/unlock`);
  }

  async resetUserPassword(userId: string): Promise<{ temporary_password: string }> {
    const response = await apiClient.post(`/admin/security/accounts/${userId}/reset-password`);
    return response.data.data;
  }
}

export default new AdminSecurityService();
