import knex from '../../database/db';
import { AppError } from '../../utils/errors';

export default {
  Query: {
    crew: async (_: any, { id }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const crew = await knex('crews')
        .where('id', id)
        .first();

      if (!crew) {
        throw new AppError('Crew not found', 404);
      }

      return crew;
    },

    crews: async (_: any, { isActive = true }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      return knex('crews')
        .where('is_active', isActive)
        .select('*');
    },

    myCrews: async (_: any, __: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      return knex('crew_members')
        .join('crews', 'crews.id', 'crew_members.crew_id')
        .where('crew_members.user_id', context.user.id)
        .where('crew_members.is_active', true)
        .select('crew_members.*', 'crews.name', 'crews.description', 'crews.type');
    }
  },

  Mutation: {
    createCrew: async (_: any, { input }: any, context: any) => {
      if (!context.user || !['lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const [crew] = await knex('crews')
        .insert({
          name: input.name,
          description: input.description,
          type: input.type,
          max_members: input.maxMembers,
          requires_approval: input.requiresApproval !== false,
          contact_email: input.contactEmail,
          contact_phone: input.contactPhone,
          meeting_location: input.meetingLocation,
          meeting_time: input.meetingTime,
          special_instructions: input.specialInstructions,
          is_active: true
        })
        .returning('*');

      // Add the creator as a lead member
      await knex('crew_members').insert({
        crew_id: crew.id,
        user_id: context.user.id,
        role: 'lead',
        is_active: true,
        approved_at: knex.fn.now(),
        approved_by: context.user.id
      });

      return crew;
    },

    updateCrew: async (_: any, { id, input }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      // Check if user is a lead of this crew
      const isLead = await knex('crew_members')
        .where('crew_id', id)
        .where('user_id', context.user.id)
        .where('role', 'lead')
        .first();

      if (!isLead && !['admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const updates: any = {};
      if (input.name !== undefined) updates.name = input.name;
      if (input.description !== undefined) updates.description = input.description;
      if (input.maxMembers !== undefined) updates.max_members = input.maxMembers;
      if (input.requiresApproval !== undefined) updates.requires_approval = input.requiresApproval;
      if (input.contactEmail !== undefined) updates.contact_email = input.contactEmail;
      if (input.contactPhone !== undefined) updates.contact_phone = input.contactPhone;
      if (input.meetingLocation !== undefined) updates.meeting_location = input.meetingLocation;
      if (input.meetingTime !== undefined) updates.meeting_time = input.meetingTime;
      if (input.specialInstructions !== undefined) updates.special_instructions = input.specialInstructions;
      if (input.isActive !== undefined) updates.is_active = input.isActive;

      updates.updated_at = knex.fn.now();

      const [updatedCrew] = await knex('crews')
        .where('id', id)
        .update(updates)
        .returning('*');

      return updatedCrew;
    },

    joinCrew: async (_: any, { crewId, message }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const crew = await knex('crews')
        .where('id', crewId)
        .first();

      if (!crew || !crew.is_active) {
        throw new AppError('Crew not found or inactive', 404);
      }

      // Check if already a member
      const existingMember = await knex('crew_members')
        .where('crew_id', crewId)
        .where('user_id', context.user.id)
        .first();

      if (existingMember) {
        throw new AppError('Already a member of this crew', 400);
      }

      // Create registration request if approval required
      if (crew.requires_approval) {
        const [request] = await knex('registration_requests')
          .insert({
            type: 'crew_join',
            status: 'pending',
            request_data: JSON.stringify({ crewId, message }),
            requester_id: context.user.id,
            crew_id: crewId
          })
          .returning('*');

        return request;
      }

      // Direct join if no approval required
      await knex('crew_members').insert({
        crew_id: crewId,
        user_id: context.user.id,
        role: 'member',
        is_active: true,
        approved_at: knex.fn.now()
      });

      return null;
    },

    leaveCrew: async (_: any, { crewId }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      await knex('crew_members')
        .where('crew_id', crewId)
        .where('user_id', context.user.id)
        .update({
          is_active: false,
          updated_at: knex.fn.now()
        });

      return true;
    }
  },

  Crew: {
    members: async (parent: any) => {
      return knex('crew_members')
        .join('users', 'users.id', 'crew_members.user_id')
        .where('crew_members.crew_id', parent.id)
        .where('crew_members.is_active', true)
        .select('crew_members.*', 'users.*');
    },

    memberCount: async (parent: any) => {
      const result = await knex('crew_members')
        .where('crew_id', parent.id)
        .where('is_active', true)
        .count('* as count')
        .first();

      return result?.count || 0;
    },

    leads: async (parent: any) => {
      return knex('crew_members')
        .join('users', 'users.id', 'crew_members.user_id')
        .where('crew_members.crew_id', parent.id)
        .where('crew_members.role', 'lead')
        .where('crew_members.is_active', true)
        .select('users.*');
    },

    booths: async (parent: any) => {
      return knex('booths')
        .where('crew_id', parent.id)
        .where('is_active', true)
        .select('*');
    },

    announcements: async (parent: any) => {
      return knex('announcements')
        .where('crew_id', parent.id)
        .where('is_active', true)
        .orderBy('created_at', 'desc')
        .select('*');
    }
  },

  CrewMember: {
    user: async (parent: any) => {
      return knex('users')
        .where('id', parent.user_id)
        .first();
    },

    crew: async (parent: any) => {
      return knex('crews')
        .where('id', parent.crew_id)
        .first();
    },

    approvedBy: async (parent: any) => {
      if (!parent.approved_by) return null;
      return knex('users')
        .where('id', parent.approved_by)
        .first();
    }
  }
};