import knex from '../../database/db';
import { AppError } from '../../utils/errors';

export default {
  Query: {
    notifications: async (_: any, { unreadOnly }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      let query = knex('notifications')
        .where('user_id', context.user.id)
        .orderBy('created_at', 'desc');

      if (unreadOnly) {
        query = query.where('is_read', false);
      }

      return query.select('*');
    },

    unreadNotificationCount: async (_: any, __: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const result = await knex('notifications')
        .where('user_id', context.user.id)
        .where('is_read', false)
        .count('* as count')
        .first();

      return result?.count || 0;
    },

    announcements: async (_: any, { crew, active = true }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      let query = knex('announcements');

      if (active !== undefined) {
        query = query.where('is_active', active);
      }

      if (crew) {
        query = query.where('crew_id', crew);
      } else {
        // Get announcements for user's crews or system-wide
        const userCrews = await knex('crew_members')
          .where('user_id', context.user.id)
          .where('is_active', true)
          .pluck('crew_id');

        query = query.where(function() {
          this.whereIn('crew_id', userCrews).orWhereNull('crew_id');
        });
      }

      return query
        .orderBy('priority', 'desc')
        .orderBy('created_at', 'desc')
        .select('*');
    },

    registrationRequests: async (_: any, { status, type }: any, context: any) => {
      if (!context.user || !['lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      let query = knex('registration_requests');

      if (status) {
        query = query.where('status', status);
      }

      if (type) {
        query = query.where('type', type);
      }

      // If user is a lead, only show requests for their crews
      if (context.user.role === 'lead') {
        const userCrews = await knex('crew_members')
          .where('user_id', context.user.id)
          .where('role', 'lead')
          .where('is_active', true)
          .pluck('crew_id');

        query = query.whereIn('crew_id', userCrews);
      }

      return query
        .orderBy('created_at', 'desc')
        .select('*');
    },

    myRegistrationRequests: async (_: any, __: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      return knex('registration_requests')
        .where('requester_id', context.user.id)
        .orderBy('created_at', 'desc')
        .select('*');
    }
  },

  Mutation: {
    markNotificationRead: async (_: any, { id }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const [notification] = await knex('notifications')
        .where('id', id)
        .where('user_id', context.user.id)
        .update({
          is_read: true,
          read_at: knex.fn.now()
        })
        .returning('*');

      if (!notification) {
        throw new AppError('Notification not found', 404);
      }

      return notification;
    },

    markAllNotificationsRead: async (_: any, __: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      await knex('notifications')
        .where('user_id', context.user.id)
        .where('is_read', false)
        .update({
          is_read: true,
          read_at: knex.fn.now()
        });

      return true;
    },

    sendNotification: async (_: any, { input }: any, context: any) => {
      if (!context.user || !['staff', 'lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const [notification] = await knex('notifications')
        .insert({
          user_id: input.userId,
          type: input.type,
          title: input.title,
          message: input.message,
          priority: input.priority || 0,
          data: input.data,
          sender_id: context.user.id,
          expires_at: input.expiresAt,
          is_read: false
        })
        .returning('*');

      // In a real implementation, we would emit this via WebSocket/subscription
      // pubsub.publish('NOTIFICATION_RECEIVED', { notificationReceived: notification });

      return notification;
    },

    createAnnouncement: async (_: any, { input }: any, context: any) => {
      if (!context.user || !['lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      // If creating crew announcement, verify user is a lead of that crew
      if (input.crewId) {
        const isLead = await knex('crew_members')
          .where('crew_id', input.crewId)
          .where('user_id', context.user.id)
          .where('role', 'lead')
          .first();

        if (!isLead && !['admin', 'developer'].includes(context.user.role)) {
          throw new AppError('Not a lead of this crew', 403);
        }
      }

      const [announcement] = await knex('announcements')
        .insert({
          title: input.title,
          content: input.content,
          priority: input.priority || 0,
          starts_at: input.startsAt,
          ends_at: input.endsAt,
          author_id: context.user.id,
          crew_id: input.crewId,
          is_active: true
        })
        .returning('*');

      return announcement;
    },

    updateAnnouncement: async (_: any, { id, input }: any, context: any) => {
      if (!context.user || !['lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const announcement = await knex('announcements')
        .where('id', id)
        .first();

      if (!announcement) {
        throw new AppError('Announcement not found', 404);
      }

      // Check permissions
      if (announcement.author_id !== context.user.id &&
          !['admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Not the author of this announcement', 403);
      }

      const updates: any = {};
      if (input.title !== undefined) updates.title = input.title;
      if (input.content !== undefined) updates.content = input.content;
      if (input.priority !== undefined) updates.priority = input.priority;
      if (input.startsAt !== undefined) updates.starts_at = input.startsAt;
      if (input.endsAt !== undefined) updates.ends_at = input.endsAt;
      if (input.isActive !== undefined) updates.is_active = input.isActive;

      updates.updated_at = knex.fn.now();

      const [updatedAnnouncement] = await knex('announcements')
        .where('id', id)
        .update(updates)
        .returning('*');

      return updatedAnnouncement;
    },

    deleteAnnouncement: async (_: any, { id }: any, context: any) => {
      if (!context.user || !['admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      await knex('announcements')
        .where('id', id)
        .update({
          is_active: false,
          updated_at: knex.fn.now()
        });

      return true;
    },

    processRegistrationRequest: async (_: any, { id, approved, notes }: any, context: any) => {
      if (!context.user || !['lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const request = await knex('registration_requests')
        .where('id', id)
        .first();

      if (!request) {
        throw new AppError('Request not found', 404);
      }

      // Check permissions for crew requests
      if (request.crew_id && context.user.role === 'lead') {
        const isLead = await knex('crew_members')
          .where('crew_id', request.crew_id)
          .where('user_id', context.user.id)
          .where('role', 'lead')
          .first();

        if (!isLead) {
          throw new AppError('Not a lead of this crew', 403);
        }
      }

      const [updatedRequest] = await knex('registration_requests')
        .where('id', id)
        .update({
          status: approved ? 'approved' : 'rejected',
          processed_by: context.user.id,
          processed_at: knex.fn.now(),
          notes
        })
        .returning('*');

      // If approved, perform the appropriate action
      if (approved) {
        const requestData = JSON.parse(request.request_data);

        if (request.type === 'crew_join') {
          await knex('crew_members').insert({
            crew_id: request.crew_id,
            user_id: request.requester_id,
            role: 'member',
            is_active: true,
            approved_at: knex.fn.now(),
            approved_by: context.user.id
          });
        } else if (request.type === 'booth_vendor') {
          const currentYear = new Date().getFullYear();
          await knex('booth_assignments').insert({
            booth_id: request.booth_id,
            user_id: request.requester_id,
            year: currentYear,
            start_date: new Date(`${currentYear}-06-01`),
            end_date: new Date(`${currentYear}-08-31`),
            is_active: true
          });
        }
      }

      return updatedRequest;
    }
  },

  Notification: {
    user: async (parent: any) => {
      return knex('users')
        .where('id', parent.user_id)
        .first();
    },

    sender: async (parent: any) => {
      if (!parent.sender_id) return null;
      return knex('users')
        .where('id', parent.sender_id)
        .first();
    }
  },

  Announcement: {
    author: async (parent: any) => {
      return knex('users')
        .where('id', parent.author_id)
        .first();
    },

    crew: async (parent: any) => {
      if (!parent.crew_id) return null;
      return knex('crews')
        .where('id', parent.crew_id)
        .first();
    }
  },

  RegistrationRequest: {
    requester: async (parent: any) => {
      return knex('users')
        .where('id', parent.requester_id)
        .first();
    },

    processedBy: async (parent: any) => {
      if (!parent.processed_by) return null;
      return knex('users')
        .where('id', parent.processed_by)
        .first();
    },

    crew: async (parent: any) => {
      if (!parent.crew_id) return null;
      return knex('crews')
        .where('id', parent.crew_id)
        .first();
    },

    booth: async (parent: any) => {
      if (!parent.booth_id) return null;
      return knex('booths')
        .where('id', parent.booth_id)
        .first();
    }
  }
};