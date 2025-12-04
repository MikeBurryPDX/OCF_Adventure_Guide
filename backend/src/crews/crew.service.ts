import knex from '../database/db';
import { AppError } from '../utils/errors';
import { Crew, CrewMember, CreateCrewInput, UpdateCrewInput } from './crew.types';

export class CrewService {
  /**
   * Get all crews with optional filters
   */
  async getAllCrews(filters: {
    isActive?: boolean;
    isRecruiting?: boolean;
    category?: string;  // Deprecated - use teamCategory instead
    teamId?: string;
    teamCategory?: string;
    teamType?: string;
  } = {}) {
    let query = knex('crews')
      .leftJoin('teams', 'teams.id', 'crews.team_id')
      .select(
        'crews.*',
        'teams.name as team_name',
        'teams.code as team_code',
        'teams.category as team_category',
        'teams.type as team_type'
      );

    if (filters.isActive !== undefined) {
      query = query.where('crews.is_active', filters.isActive);
    }
    if (filters.isRecruiting !== undefined) {
      query = query.where('crews.is_recruiting', filters.isRecruiting);
    }
    // Keep for backward compatibility but deprecated
    if (filters.category) {
      query = query.where('crews.category', filters.category);
    }
    // New team-based filters
    if (filters.teamId) {
      query = query.where('crews.team_id', filters.teamId);
    }
    if (filters.teamCategory) {
      query = query.where('teams.category', filters.teamCategory);
    }
    if (filters.teamType) {
      query = query.where('teams.type', filters.teamType);
    }

    // Order by team name first, then crew name
    return query.orderBy('teams.name', 'asc').orderBy('crews.name', 'asc');
  }

  /**
   * Get a single crew by ID
   */
  async getCrewById(id: string) {
    const crew = await knex('crews')
      .where('id', id)
      .first();

    if (!crew) {
      throw new AppError('Crew not found', 404);
    }

    // Get member count
    const memberCount = await knex('crew_members')
      .where('crew_id', id)
      .where('status', 'approved')
      .count('* as count')
      .first();

    crew.memberCount = memberCount?.count || 0;

    return crew;
  }

  /**
   * Get all crews for a specific user
   */
  async getUserCrews(userId: string) {
    return knex('crew_members')
      .join('crews', 'crews.id', 'crew_members.crew_id')
      .where('crew_members.user_id', userId)
      .where('crew_members.status', 'approved')
      .select(
        'crews.*',
        'crew_members.role',
        'crew_members.joined_at',
        'crew_members.can_edit_crew',
        'crew_members.can_manage_members',
        'crew_members.can_send_announcements'
      )
      .orderBy('crew_members.joined_at', 'desc');
  }

  /**
   * Create a new crew
   */
  async createCrew(data: CreateCrewInput, creatorId: string): Promise<Crew> {
    const trx = await knex.transaction();

    try {
      // Check if crew name already exists
      const existing = await trx('crews')
        .where('name', data.name)
        .first();

      if (existing) {
        throw new AppError('Crew name already exists', 400);
      }

      // team_id is now required
      if (!data.team_id) {
        throw new AppError('team_id is required', 400);
      }

      const team = await trx('teams')
        .where('id', data.team_id)
        .first();

      if (!team) {
        throw new AppError('Team not found', 404);
      }

      // Verify creator has permission to create crews in this team
      // Team leads and their delegates can create crews
      const isTeamLead = team.team_lead_id === creatorId;
      const isDelegateArray = team.team_lead_delegates;
      const isDelegate = isDelegateArray && Array.isArray(isDelegateArray) && isDelegateArray.includes(creatorId);

      // Check if user has permission through team membership
      const teamMember = await trx('team_members')
        .where('team_id', data.team_id)
        .where('user_id', creatorId)
        .where('status', 'approved')
        .first();

      const canManageCrews = teamMember && teamMember.can_manage_crews;

      if (!isTeamLead && !isDelegate && !canManageCrews) {
        throw new AppError('You do not have permission to create crews in this team', 403);
      }

      // Check if crew name is unique within the team
      const existingInTeam = await trx('crews')
        .where('name', data.name)
        .where('team_id', data.team_id)
        .first();

      if (existingInTeam) {
        throw new AppError('Crew name already exists in this team', 400);
      }

      // Create the crew
      const [crew] = await trx('crews')
        .insert({
          name: data.name,
          code: data.code,
          description: data.description,
          team_id: data.team_id,
          email: data.email,
          phone: data.phone,
          website: data.website,
          lead_id: creatorId, // Legacy field
          crew_lead_id: data.crew_lead_id || creatorId, // New field
          crew_lead_delegates: data.crew_lead_delegates ? JSON.stringify(data.crew_lead_delegates) : null,
          shift_name: data.shift_name,
          shift_details: data.shift_details ? JSON.stringify(data.shift_details) : null,
          requirements_list: data.requirements_list || data.requirements,
          max_members: data.max_members || 50,
          is_active: true,
          is_recruiting: data.is_recruiting || false,
          currently_recruiting: data.currently_recruiting || data.is_recruiting || false,
          visibility: data.visibility || 'public',
          requires_approval: data.requires_approval !== false,
          meeting_info: data.meeting_info ? JSON.stringify(data.meeting_info) : null,
          requirements: data.requirements ? JSON.stringify(data.requirements) : null,
          benefits: data.benefits ? JSON.stringify(data.benefits) : null,
          crew_type: data.crew_type,
          logo_url: data.logo_url,
          banner_url: data.banner_url,
          year_founded: data.year_founded,
          member_count: 1
        })
        .returning('*');

      // Add the creator as the lead member
      await trx('crew_members').insert({
        crew_id: crew.id,
        user_id: creatorId,
        team_id: data.team_id,
        role: 'lead',
        status: 'approved',
        joined_at: knex.fn.now(),
        can_edit_crew: true,
        can_manage_members: true,
        can_send_announcements: true
      });

      // Update team crew count
      await trx('teams')
        .where('id', data.team_id)
        .increment('crew_count', 1);

      await trx.commit();
      return crew;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  /**
   * Update crew details
   */
  async updateCrew(id: string, data: UpdateCrewInput, userId: string, userRole: string): Promise<Crew> {
    // Check permissions
    const canEdit = await this.canEditCrew(id, userId, userRole);
    if (!canEdit) {
      throw new AppError('Insufficient permissions to edit this crew', 403);
    }

    const updates: any = {};
    const allowedFields = [
      'name', 'code', 'description', 'email', 'phone', 'website',
      'max_members', 'is_recruiting', 'currently_recruiting', 'visibility', 'requires_approval',
      'meeting_info', 'requirements', 'benefits', 'logo_url', 'banner_url',
      'crew_lead_id', 'crew_lead_delegates', 'shift_name', 'shift_details', 'requirements_list'
    ];

    for (const field of allowedFields) {
      if (data[field as keyof UpdateCrewInput] !== undefined) {
        if (['meeting_info', 'requirements', 'benefits', 'shift_details', 'crew_lead_delegates'].includes(field)) {
          updates[field] = JSON.stringify(data[field as keyof UpdateCrewInput]);
        } else {
          updates[field] = data[field as keyof UpdateCrewInput];
        }
      }
    }

    updates.updated_at = knex.fn.now();

    const [updatedCrew] = await knex('crews')
      .where('id', id)
      .update(updates)
      .returning('*');

    return updatedCrew;
  }

  /**
   * Delete/deactivate a crew
   */
  async deleteCrew(id: string, userId: string, userRole: string) {
    // Only admins and developers can delete crews
    if (!['admin', 'developer'].includes(userRole)) {
      throw new AppError('Only admins can delete crews', 403);
    }

    await knex('crews')
      .where('id', id)
      .update({
        is_active: false,
        updated_at: knex.fn.now()
      });

    return { success: true };
  }

  /**
   * Get crew members
   */
  async getCrewMembers(crewId: string, includeApplications = false) {
    const members = await knex('crew_members')
      .join('users', 'users.id', 'crew_members.user_id')
      .where('crew_members.crew_id', crewId)
      .where('crew_members.status', 'approved')
      .select(
        'crew_members.*',
        'users.email',
        'users.first_name',
        'users.last_name',
        'users.display_name',
        'users.avatar_url',
        'users.role as user_role',
        'users.staff_type'
      )
      .orderBy('crew_members.role', 'asc')
      .orderBy('crew_members.joined_at', 'asc');

    if (includeApplications) {
      const applications = await knex('crew_applications')
        .join('users', 'users.id', 'crew_applications.user_id')
        .where('crew_applications.crew_id', crewId)
        .where('crew_applications.status', 'pending')
        .select(
          'crew_applications.*',
          'users.email',
          'users.first_name',
          'users.last_name',
          'users.display_name',
          'users.avatar_url'
        )
        .orderBy('crew_applications.created_at', 'desc');

      return { members, applications };
    }

    return members;
  }

  /**
   * Apply to join a crew
   */
  async applyToJoinCrew(crewId: string, userId: string, message?: string, answers?: any) {
    // Check if crew exists and is recruiting
    const crew = await knex('crews')
      .where('id', crewId)
      .where('is_active', true)
      .first();

    if (!crew) {
      throw new AppError('Crew not found or inactive', 404);
    }

    // Check if already a member
    const existingMember = await knex('crew_members')
      .where('crew_id', crewId)
      .where('user_id', userId)
      .first();

    if (existingMember) {
      if (existingMember.status === 'approved') {
        throw new AppError('You are already a member of this crew', 400);
      }
      throw new AppError('You have already applied to this crew', 400);
    }

    // Check for existing application
    const existingApplication = await knex('crew_applications')
      .where('crew_id', crewId)
      .where('user_id', userId)
      .where('status', 'pending')
      .first();

    if (existingApplication) {
      throw new AppError('You already have a pending application for this crew', 400);
    }

    // If crew doesn't require approval, add as member directly
    if (!crew.requires_approval) {
      const [member] = await knex('crew_members')
        .insert({
          crew_id: crewId,
          user_id: userId,
          role: 'member',
          status: 'approved',
          joined_at: knex.fn.now()
        })
        .returning('*');

      // Update member count
      await knex('crews')
        .where('id', crewId)
        .increment('member_count', 1);

      return { type: 'direct_join', data: member };
    }

    // Create application
    const [application] = await knex('crew_applications')
      .insert({
        crew_id: crewId,
        user_id: userId,
        message,
        answers: answers ? JSON.stringify(answers) : null,
        status: 'pending'
      })
      .returning('*');

    return { type: 'application', data: application };
  }

  /**
   * Approve or reject a crew application
   */
  async handleApplication(applicationId: string, action: 'approve' | 'reject', reviewerId: string, notes?: string) {
    const application = await knex('crew_applications')
      .where('id', applicationId)
      .first();

    if (!application) {
      throw new AppError('Application not found', 404);
    }

    if (application.status !== 'pending') {
      throw new AppError('Application has already been processed', 400);
    }

    const trx = await knex.transaction();

    try {
      // Update application status
      await trx('crew_applications')
        .where('id', applicationId)
        .update({
          status: action === 'approve' ? 'approved' : 'rejected',
          reviewed_by: reviewerId,
          reviewed_at: knex.fn.now(),
          review_notes: notes
        });

      if (action === 'approve') {
        // Add as crew member
        await trx('crew_members').insert({
          crew_id: application.crew_id,
          user_id: application.user_id,
          role: 'member',
          status: 'approved',
          joined_at: knex.fn.now()
        });

        // Update member count
        await trx('crews')
          .where('id', application.crew_id)
          .increment('member_count', 1);
      }

      await trx.commit();
      return { success: true };
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  /**
   * Update crew member role or permissions
   */
  async updateMemberRole(crewId: string, memberId: string, updates: any, updaterId: string, updaterRole: string) {
    // Check permissions
    const canManage = await this.canManageMembers(crewId, updaterId, updaterRole);
    if (!canManage) {
      throw new AppError('Insufficient permissions to manage crew members', 403);
    }

    const allowedUpdates: any = {};
    const allowedFields = ['role', 'can_edit_crew', 'can_manage_members', 'can_send_announcements'];

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        allowedUpdates[field] = updates[field];
      }
    }

    allowedUpdates.updated_at = knex.fn.now();

    await knex('crew_members')
      .where('crew_id', crewId)
      .where('user_id', memberId)
      .update(allowedUpdates);

    return { success: true };
  }

  /**
   * Remove a member from a crew
   */
  async removeMember(crewId: string, memberId: string, removerId: string, removerRole: string) {
    // Check permissions
    const canManage = await this.canManageMembers(crewId, removerId, removerRole);
    if (!canManage && memberId !== removerId) {
      throw new AppError('Insufficient permissions to remove crew members', 403);
    }

    const trx = await knex.transaction();

    try {
      await trx('crew_members')
        .where('crew_id', crewId)
        .where('user_id', memberId)
        .update({
          status: 'removed',
          left_at: knex.fn.now(),
          updated_at: knex.fn.now()
        });

      // Update member count
      await trx('crews')
        .where('id', crewId)
        .decrement('member_count', 1);

      await trx.commit();
      return { success: true };
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  /**
   * Check if a user can edit a crew
   */
  private async canEditCrew(crewId: string, userId: string, userRole: string): Promise<boolean> {
    // Admins and developers can always edit
    if (['admin', 'developer'].includes(userRole)) {
      return true;
    }

    // Check if user is a crew lead or has edit permissions
    const member = await knex('crew_members')
      .where('crew_id', crewId)
      .where('user_id', userId)
      .where('status', 'approved')
      .first();

    return member && (member.role === 'lead' || member.can_edit_crew);
  }

  /**
   * Check if a user can manage crew members
   */
  private async canManageMembers(crewId: string, userId: string, userRole: string): Promise<boolean> {
    // Admins and developers can always manage
    if (['admin', 'developer'].includes(userRole)) {
      return true;
    }

    // Check if user is a crew lead or has management permissions
    const member = await knex('crew_members')
      .where('crew_id', crewId)
      .where('user_id', userId)
      .where('status', 'approved')
      .first();

    return member && (member.role === 'lead' || member.can_manage_members);
  }
}

export default new CrewService();