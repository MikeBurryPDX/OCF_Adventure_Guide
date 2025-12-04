import { apiClient } from './api';
import {
  DashboardSummary,
  UserStats,
  UserGrowthData,
  UserActivityData,
  TeamStats,
  CrewStats,
  VendorStats,
} from '../types/admin.types';

class AdminReportsService {
  // ============================================================================
  // Dashboard Methods
  // ============================================================================

  async getDashboardSummary(): Promise<DashboardSummary> {
    const response = await apiClient.get('/admin/reports/dashboard');
    return response.data.data;
  }

  // ============================================================================
  // User Analytics Methods
  // ============================================================================

  async getUserStats(): Promise<UserStats> {
    const response = await apiClient.get('/admin/reports/users/stats');
    return response.data.data;
  }

  async getUserGrowth(params?: { start_date?: string; end_date?: string }): Promise<UserGrowthData[]> {
    const response = await apiClient.get('/admin/reports/users/growth', { params });
    return response.data.data;
  }

  async getUserActivity(params?: { start_date?: string; end_date?: string }): Promise<UserActivityData[]> {
    const response = await apiClient.get('/admin/reports/users/activity', { params });
    return response.data.data;
  }

  // ============================================================================
  // Team/Crew Analytics Methods
  // ============================================================================

  async getTeamStats(): Promise<TeamStats> {
    const response = await apiClient.get('/admin/reports/teams/stats');
    return response.data.data;
  }

  async getCrewStats(): Promise<CrewStats> {
    const response = await apiClient.get('/admin/reports/crews/stats');
    return response.data.data;
  }

  async getTeamMembershipReport(params?: { team_id?: string }): Promise<any> {
    const response = await apiClient.get('/admin/reports/teams/membership', { params });
    return response.data.data;
  }

  // ============================================================================
  // Activity Analytics Methods
  // ============================================================================

  async getActivityStats(params?: { start_date?: string; end_date?: string }): Promise<any> {
    const response = await apiClient.get('/admin/reports/activity/stats', { params });
    return response.data.data;
  }

  // ============================================================================
  // Vendor Analytics Methods
  // ============================================================================

  async getVendorStats(): Promise<VendorStats> {
    const response = await apiClient.get('/admin/reports/vendors/stats');
    return response.data.data;
  }

  // ============================================================================
  // Report Execution Methods
  // ============================================================================

  async executeReport(key: string, params?: any): Promise<any> {
    const response = await apiClient.post(`/admin/reports/execute/${key}`, params);
    return response.data.data;
  }

  async getReportExecutions(key: string): Promise<any[]> {
    const response = await apiClient.get(`/admin/reports/executions/${key}`);
    return response.data.data;
  }

  // ============================================================================
  // Export Methods
  // ============================================================================

  async exportReportAsCSV(reportType: string, data: any[]): Promise<string> {
    // Convert data to CSV format
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row =>
        headers.map(header => {
          const value = row[header];
          const escaped = String(value).replace(/"/g, '""');
          return `"${escaped}"`;
        }).join(',')
      )
    ];

    return csvRows.join('\n');
  }

  downloadCSV(filename: string, csvContent: string): void {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export default new AdminReportsService();
