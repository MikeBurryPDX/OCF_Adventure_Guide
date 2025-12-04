import knex from '../database/db';
import { AppError } from '../utils/errors';
import {
  Team,
  TeamMember,
  TeamApplication,
  CreateTeamInput,
  UpdateTeamInput,
  TeamType
} from './team.types';
import { UserRole } from '../models/auth.types';

export class TeamService {
  /**
   * Get all teams with optional filters
   */
  async getAllTeams(filters: {
    type?: TeamType;
    isActive?: boolean;
    isRecruiting?: boolean;
    category?: string;
  } = {}): Promise<Team[]> {
    let query = knex('teams').select('*');

    if (filters.type) {
      query = query.where('type', filters.type);
    }
    if (filters.isActive !== undefined) {
      query = query.where('is_active', filters.isActive);
    }
    if (filters.isRecruiting !== undefined) {
      query = query.where('is_recruiting', filters.isRecruiting);
    }
    if (filters.category) {
      query = query.where('category', filters.category);
    }

    return query.orderBy('name', 'asc');
  }

  /**
   * Get a single team by ID
   */
  async getTeamById(id: string): Promise<Team> {
    const team = await knex('teams')
      .where('id', id)
      .first();

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    // Get crew count
    const crewCount = await knex('crews')
      .where('team_id', id)
      .where('is_active', true)
      .count('* as count')
      .first();

    // Get total member count across all crews
    const memberCount = await knex('crew_members')
      .join('crews', 'crews.id', 'crew_members.crew_id')
      .where('crews.team_id', id)
      .where('crew_members.status', 'approved')
      .count('* as count')
      .first();

    team.crew_count = crewCount?.count || 0;
    team.total_member_count = memberCount?.count || 0;

    return team;
  }

  /**
   * Get all teams for a specific user
   */
  async getUserTeams(userId: string): Promise<TeamMember[]> {
    return knex('team_members')
      .join('teams', 'teams.id', 'team_members.team_id')
      .where('team_members.user_id', userId)
      .where('team_members.status', 'approved')
      .select(
        'teams.*',
        'team_members.role',
        'team_members.joined_at',
        'team_members.can_manage_crews',
        'team_members.can_approve_members',
        'team_members.can_send_team_announcements',
        'team_members.seasons_active'
      )
      .orderBy('team_members.joined_at', 'desc');
  }

  /**
   * Create a new team
   */
  async createTeam(data: CreateTeamInput, creatorId: string): Promise<Team> {
    const trx = await knex.transaction();

    try {
      // Check if team name already exists
      const existing = await trx('teams')
        .where('name', data.name)
        .first();

      if (existing) {
        throw new AppError('Team name already exists', 400);
      }

      // Create the team
      const [team] = await trx('teams')
        .insert({
          name: data.name,
          code: data.code,
          team_code: data.team_code || data.code,
          description: data.description,
          type: data.type,
          category: data.category,
          email: data.email,
          phone: data.phone,
          website: data.website,
          max_crews: data.max_crews || 10,
          max_members_per_crew: data.max_members_per_crew || 30,
          max_team_size: data.max_team_size,
          is_active: true,
          is_recruiting: data.is_recruiting || false,
          requires_approval: data.requires_approval !== false,
          schedule: data.schedule ? JSON.stringify(data.schedule) : null,
          shifts: data.shifts ? JSON.stringify(data.shifts) : null,
          pre_post: data.pre_post || false,
          locations: data.locations ? JSON.stringify(data.locations) : null,
          requirements: data.requirements ? JSON.stringify(data.requirements) : null,
          benefits: data.benefits ? JSON.stringify(data.benefits) : null,
          team_lead_id: data.team_lead_id || creatorId,
          team_lead_delegates: data.team_lead_delegates ? JSON.stringify(data.team_lead_delegates) : null,
        })
        .returning('*');

      // Add the creator as a team member (not using 'lead' role anymore)
      await trx('team_members').insert({
        team_id: team.id,
        user_id: creatorId,
        role: 'member', // Changed from 'lead' to 'member'
        status: 'approved',
        joined_at: knex.fn.now(),
        can_manage_crews: true,
        can_approve_members: true,
        can_send_team_announcements: true,
        seasons_active: 1
      });

      await trx.commit();
      return team;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  /**
   * Update team details
   */
  async updateTeam(id: string, data: UpdateTeamInput, userId: string, userRole: string): Promise<Team> {
    // Check permissions
    const canEdit = await this.canEditTeam(id, userId, userRole);
    if (!canEdit) {
      throw new AppError('Insufficient permissions to edit this team', 403);
    }

    const updates: any = {};
    const fields = [
      'name', 'code', 'team_code', 'description', 'category', 'email', 'phone', 'website',
      'max_crews', 'max_members_per_crew', 'max_team_size', 'is_active', 'is_recruiting',
      'requires_approval', 'schedule', 'shifts', 'pre_post', 'locations', 'requirements', 'benefits',
      'team_lead_id', 'team_lead_delegates'
    ];

    for (const field of fields) {
      if (data[field as keyof UpdateTeamInput] !== undefined) {
        if (['schedule', 'shifts', 'locations', 'requirements', 'benefits', 'team_lead_delegates'].includes(field)) {
          updates[field] = JSON.stringify(data[field as keyof UpdateTeamInput]);
        } else {
          updates[field] = data[field as keyof UpdateTeamInput];
        }
      }
    }

    updates.updated_at = knex.fn.now();

    const [updatedTeam] = await knex('teams')
      .where('id', id)
      .update(updates)
      .returning('*');

    return updatedTeam;
  }

  /**
   * Get team members
   */
  async getTeamMembers(teamId: string, includeApplications = false): Promise<any> {
    const members = await knex('team_members')
      .join('users', 'users.id', 'team_members.user_id')
      .where('team_members.team_id', teamId)
      .where('team_members.status', 'approved')
      .select(
        'team_members.*',
        'users.email',
        'users.first_name',
        'users.last_name',
        'users.display_name',
        'users.avatar_url',
        'users.role as user_role'
      )
      .orderBy('team_members.role', 'asc')
      .orderBy('team_members.joined_at', 'asc');

    if (includeApplications) {
      const applications = await knex('team_applications')
        .join('users', 'users.id', 'team_applications.user_id')
        .where('team_applications.team_id', teamId)
        .where('team_applications.status', 'pending')
        .select(
          'team_applications.*',
          'users.email',
          'users.first_name',
          'users.last_name',
          'users.display_name',
          'users.avatar_url'
        )
        .orderBy('team_applications.created_at', 'desc');

      return { members, applications };
    }

    return members;
  }

  /**
   * Get all crews belonging to a team
   */
  async getTeamCrews(teamId: string): Promise<any[]> {
    return knex('crews')
      .where('team_id', teamId)
      .where('is_active', true)
      .select('*')
      .orderBy('name', 'asc');
  }

  /**
   * Apply to join a team
   */
  async applyToJoinTeam(teamId: string, userId: string, message?: string, answers?: any): Promise<any> {
    // Check if team exists and is recruiting
    const team = await knex('teams')
      .where('id', teamId)
      .where('is_active', true)
      .first();

    if (!team) {
      throw new AppError('Team not found or inactive', 404);
    }

    // Check if already a member
    const existingMember = await knex('team_members')
      .where('team_id', teamId)
      .where('user_id', userId)
      .first();

    if (existingMember) {
      if (existingMember.status === 'approved') {
        throw new AppError('You are already a member of this team', 400);
      }
      throw new AppError('You have already applied to this team', 400);
    }

    // Check for existing application
    const existingApplication = await knex('team_applications')
      .where('team_id', teamId)
      .where('user_id', userId)
      .where('status', 'pending')
      .first();

    if (existingApplication) {
      throw new AppError('You already have a pending application for this team', 400);
    }

    // If team doesn't require approval, add as member directly
    if (!team.requires_approval) {
      const [member] = await knex('team_members')
        .insert({
          team_id: teamId,
          user_id: userId,
          role: 'member',
          status: 'approved',
          joined_at: knex.fn.now(),
          seasons_active: 1
        })
        .returning('*');

      return { type: 'direct_join', data: member };
    }

    // Create application
    const [application] = await knex('team_applications')
      .insert({
        team_id: teamId,
        user_id: userId,
        message,
        answers: answers ? JSON.stringify(answers) : null,
        status: 'pending'
      })
      .returning('*');

    return { type: 'application', data: application };
  }

  /**
   * Approve or reject a team application
   */
  async handleApplication(applicationId: string, action: 'approve' | 'reject', reviewerId: string, notes?: string): Promise<any> {
    const application = await knex('team_applications')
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
      await trx('team_applications')
        .where('id', applicationId)
        .update({
          status: action === 'approve' ? 'approved' : 'rejected',
          reviewed_by: reviewerId,
          reviewed_at: knex.fn.now(),
          review_notes: notes
        });

      if (action === 'approve') {
        // Add as team member
        await trx('team_members').insert({
          team_id: application.team_id,
          user_id: application.user_id,
          role: 'member',
          status: 'approved',
          joined_at: knex.fn.now(),
          seasons_active: 1
        });
      }

      await trx.commit();
      return { success: true };
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  /**
   * Move a user between crews within the same team
   */
  async moveUserToCrew(userId: string, fromCrewId: string, toCrewId: string, moverId: string, moverRole: string): Promise<any> {
    // Verify both crews belong to the same team
    const [fromCrew, toCrew] = await knex('crews')
      .whereIn('id', [fromCrewId, toCrewId])
      .select('id', 'team_id', 'name');

    if (!fromCrew || !toCrew) {
      throw new AppError('One or both crews not found', 404);
    }

    if (fromCrew.team_id !== toCrew.team_id) {
      throw new AppError('Crews must belong to the same team', 400);
    }

    // Check permissions
    const canManage = await this.canManageTeamCrews(fromCrew.team_id, moverId, moverRole);
    if (!canManage) {
      throw new AppError('Insufficient permissions to move crew members', 403);
    }

    const trx = await knex.transaction();

    try {
      // Remove from old crew
      await trx('crew_members')
        .where('crew_id', fromCrewId)
        .where('user_id', userId)
        .update({
          status: 'removed',
          left_at: knex.fn.now(),
          updated_at: knex.fn.now()
        });

      // Add to new crew
      await trx('crew_members')
        .insert({
          crew_id: toCrewId,
          user_id: userId,
          team_id: toCrew.team_id,
          role: 'member',
          status: 'approved',
          joined_at: knex.fn.now()
        });

      // Update crew member counts
      await trx('crews')
        .where('id', fromCrewId)
        .decrement('member_count', 1);

      await trx('crews')
        .where('id', toCrewId)
        .increment('member_count', 1);

      await trx.commit();
      return {
        success: true,
        message: `User moved from ${fromCrew.name} to ${toCrew.name}`
      };
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  /**
   * Suspend or unsuspend a user
   */
  async suspendUser(userId: string, suspend: boolean, reason?: string, suspenderId?: string): Promise<any> {
    const updates: any = {
      is_suspended: suspend,
      updated_at: knex.fn.now()
    };

    if (suspend) {
      updates.suspended_at = knex.fn.now();
      updates.suspended_by = suspenderId;
      updates.suspension_reason = reason;
    } else {
      updates.suspended_at = null;
      updates.suspended_by = null;
      updates.suspension_reason = null;
    }

    await knex('users')
      .where('id', userId)
      .update(updates);

    return {
      success: true,
      message: suspend ? 'User suspended' : 'User suspension lifted'
    };
  }

  /**
   * Check if a user can edit a team
   */
  private async canEditTeam(teamId: string, userId: string, userRole: string): Promise<boolean> {
    // OCF Admin and Developer can always edit
    if ([UserRole.ADMIN, UserRole.DEVELOPER].includes(userRole as UserRole)) {
      return true;
    }

    // Get team type
    const team = await knex('teams')
      .where('id', teamId)
      .first();

    if (!team) return false;

    // Check if user is appropriate admin type for this team
    if (team.type === 'staff' && userRole === UserRole.STAFF_ADMIN) return true;
    if (team.type === 'vendor' && userRole === UserRole.VENDOR_ADMIN) return true;
    if (team.type === 'entertainment' && userRole === UserRole.ENTERTAINMENT_ADMIN) return true;

    // Check if user is the team lead
    const isTeamLead = team.team_lead_id === userId;

    // Check if user is a delegate
    const isDelegateArray = team.team_lead_delegates;
    const isDelegate = isDelegateArray && Array.isArray(isDelegateArray) && isDelegateArray.includes(userId);

    return isTeamLead || isDelegate;
  }

  /**
   * Check if a user can manage crews in a team
   */
  private async canManageTeamCrews(teamId: string, userId: string, userRole: string): Promise<boolean> {
    // OCF Admin and Developer can always manage
    if ([UserRole.ADMIN, UserRole.DEVELOPER].includes(userRole as UserRole)) {
      return true;
    }

    // Get team type
    const team = await knex('teams')
      .where('id', teamId)
      .first();

    if (!team) return false;

    // Check if user is appropriate admin type for this team
    if (team.type === 'staff' && userRole === UserRole.STAFF_ADMIN) return true;
    if (team.type === 'vendor' && userRole === UserRole.VENDOR_ADMIN) return true;
    if (team.type === 'entertainment' && userRole === UserRole.ENTERTAINMENT_ADMIN) return true;

    // Check if user is the team lead or a delegate
    const isTeamLead = team.team_lead_id === userId;
    const isDelegateArray = team.team_lead_delegates;
    const isDelegate = isDelegateArray && Array.isArray(isDelegateArray) && isDelegateArray.includes(userId);

    // Check if user has permission through team membership
    const member = await knex('team_members')
      .where('team_id', teamId)
      .where('user_id', userId)
      .where('status', 'approved')
      .first();

    return isTeamLead || isDelegate || (member && member.can_manage_crews);
  }

  /**
   * Get distinct team categories
   */
  async getTeamCategories(): Promise<string[]> {
    const categories = await knex('teams')
      .distinct('category')
      .whereNotNull('category')
      .where('is_active', true)
      .orderBy('category', 'asc')
      .pluck('category');

    return categories;
  }
}

export default new TeamService();