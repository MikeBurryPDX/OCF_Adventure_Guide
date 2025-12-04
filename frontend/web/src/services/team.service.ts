import { apiClient } from './api';
import { Team, CreateTeamInput, UpdateTeamInput, TeamMember, TeamApplication } from '../types/team.types';
import { Crew } from '../types/crew.types';

class TeamService {
  async getAllTeams(filters?: {
    type?: string;
    isActive?: boolean;
    isRecruiting?: boolean;
    category?: string;
  }): Promise<Team[]> {
    const response = await apiClient.get('/teams', { params: filters });
    return response.data.data;
  }

  async getTeam(id: string): Promise<Team> {
    const response = await apiClient.get(`/teams/${id}`);
    return response.data.data;
  }

  async getUserTeams(): Promise<Team[]> {
    const response = await apiClient.get('/teams/my-teams');
    return response.data.data;
  }

  async createTeam(data: CreateTeamInput): Promise<Team> {
    const response = await apiClient.post('/teams', data);
    return response.data.data;
  }

  async updateTeam(id: string, data: UpdateTeamInput): Promise<Team> {
    const response = await apiClient.put(`/teams/${id}`, data);
    return response.data.data;
  }

  async deleteTeam(id: string): Promise<void> {
    await apiClient.delete(`/teams/${id}`);
  }

  async getTeamMembers(teamId: string): Promise<TeamMember[]> {
    const response = await apiClient.get(`/teams/${teamId}/members`);
    return response.data.data;
  }

  async addTeamMember(teamId: string, userId: string, role?: string): Promise<TeamMember> {
    const response = await apiClient.post(`/teams/${teamId}/members`, {
      user_id: userId,
      role
    });
    return response.data.data;
  }

  async removeTeamMember(teamId: string, memberId: string): Promise<void> {
    await apiClient.delete(`/teams/${teamId}/members/${memberId}`);
  }

  async updateTeamMember(teamId: string, memberId: string, updates: any): Promise<TeamMember> {
    const response = await apiClient.put(`/teams/${teamId}/members/${memberId}`, updates);
    return response.data.data;
  }

  async getTeamApplications(teamId: string): Promise<TeamApplication[]> {
    const response = await apiClient.get(`/teams/${teamId}/applications`);
    return response.data.data;
  }

  async applyToTeam(teamId: string, data: { message?: string }): Promise<TeamApplication> {
    const response = await apiClient.post(`/teams/${teamId}/apply`, data);
    return response.data.data;
  }

  async approveApplication(teamId: string, applicationId: string): Promise<TeamApplication> {
    const response = await apiClient.post(`/teams/${teamId}/applications/${applicationId}/approve`);
    return response.data.data;
  }

  async rejectApplication(teamId: string, applicationId: string): Promise<TeamApplication> {
    const response = await apiClient.post(`/teams/${teamId}/applications/${applicationId}/reject`);
    return response.data.data;
  }

  async getTeamCrews(teamId: string): Promise<Crew[]> {
    const response = await apiClient.get(`/teams/${teamId}/crews`);
    return response.data.data;
  }

  async getTeamEvents(teamId: string): Promise<any[]> {
    const response = await apiClient.get(`/teams/${teamId}/events`);
    return response.data.data;
  }

  async getTeamAnnouncements(teamId: string): Promise<any[]> {
    const response = await apiClient.get(`/teams/${teamId}/announcements`);
    return response.data.data;
  }

  async createTeamAnnouncement(teamId: string, data: any): Promise<any> {
    const response = await apiClient.post(`/teams/${teamId}/announcements`, data);
    return response.data.data;
  }

  async uploadTeamLogo(teamId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('logo', file);
    const response = await apiClient.post(`/teams/${teamId}/logo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data.url;
  }

  async uploadTeamBanner(teamId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('banner', file);
    const response = await apiClient.post(`/teams/${teamId}/banner`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.data.url;
  }

  async suspendUser(userId: string, suspend: boolean, reason?: string): Promise<void> {
    const response = await apiClient.post(`/teams/users/${userId}/suspend`, {
      suspend,
      reason
    });
    return response.data.data;
  }
}

export default new TeamService();