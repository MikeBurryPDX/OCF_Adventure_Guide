import { apiClient } from './api';
import { Crew, CreateCrewInput } from '../types/crew.types';

class CrewService {
  async getAllCrews(filters?: {
    teamId?: string;
    isActive?: boolean;
    isRecruiting?: boolean;
  }): Promise<Crew[]> {
    const response = await apiClient.get('/crews', { params: filters });
    return response.data.data;
  }

  async getCrew(id: string): Promise<Crew> {
    const response = await apiClient.get(`/crews/${id}`);
    return response.data.data;
  }

  async getUserCrews(): Promise<Crew[]> {
    const response = await apiClient.get('/crews/my-crews');
    return response.data.data;
  }

  async createCrew(data: CreateCrewInput): Promise<Crew> {
    const response = await apiClient.post('/crews', data);
    return response.data.data;
  }

  async updateCrew(id: string, data: Partial<CreateCrewInput>): Promise<Crew> {
    const response = await apiClient.put(`/crews/${id}`, data);
    return response.data.data;
  }

  async deleteCrew(id: string): Promise<void> {
    await apiClient.delete(`/crews/${id}`);
  }

  async getCrewMembers(crewId: string): Promise<any[]> {
    const response = await apiClient.get(`/crews/${crewId}/members`);
    return response.data.data;
  }

  async addCrewMember(crewId: string, userId: string): Promise<any> {
    const response = await apiClient.post(`/crews/${crewId}/members`, {
      user_id: userId
    });
    return response.data.data;
  }

  async removeCrewMember(crewId: string, memberId: string): Promise<void> {
    await apiClient.delete(`/crews/${crewId}/members/${memberId}`);
  }

  async updateCrewMember(crewId: string, memberId: string, updates: any): Promise<any> {
    const response = await apiClient.put(`/crews/${crewId}/members/${memberId}`, updates);
    return response.data.data;
  }

  async getCrewApplications(crewId: string): Promise<any[]> {
    const response = await apiClient.get(`/crews/${crewId}/applications`);
    return response.data.data;
  }

  async applyToCrew(crewId: string, data: { message?: string }): Promise<any> {
    const response = await apiClient.post(`/crews/${crewId}/apply`, data);
    return response.data.data;
  }

  async approveApplication(crewId: string, applicationId: string): Promise<any> {
    const response = await apiClient.post(`/crews/${crewId}/applications/${applicationId}/approve`);
    return response.data.data;
  }

  async rejectApplication(crewId: string, applicationId: string): Promise<any> {
    const response = await apiClient.post(`/crews/${crewId}/applications/${applicationId}/reject`);
    return response.data.data;
  }

  async getCrewEvents(crewId: string): Promise<any[]> {
    const response = await apiClient.get(`/crews/${crewId}/events`);
    return response.data.data;
  }

  async getCrewAnnouncements(crewId: string): Promise<any[]> {
    const response = await apiClient.get(`/crews/${crewId}/announcements`);
    return response.data.data;
  }

  async createCrewAnnouncement(crewId: string, data: any): Promise<any> {
    const response = await apiClient.post(`/crews/${crewId}/announcements`, data);
    return response.data.data;
  }
}

export default new CrewService();
