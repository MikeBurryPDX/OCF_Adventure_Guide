import knex from '../../database/db';
import { AppError } from '../../utils/errors';

export default {
  Query: {
    user: async (_: any, { id }: any, context: any) => {
      // Check authentication
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const user = await knex('users')
        .where('id', id)
        .first();

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Check privacy settings
      if (user.profile_visibility === 'private' && user.id !== context.user.id) {
        throw new AppError('Profile is private', 403);
      }

      return user;
    },

    users: async (_: any, { filter, first = 20, after }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      let query = knex('users').where('is_active', true);

      if (filter) {
        if (filter.role) query = query.where('role', filter.role);
        if (filter.staffType) query = query.where('staff_type', filter.staffType);
        if (filter.searchable !== undefined) query = query.where('searchable', filter.searchable);
        if (filter.isActive !== undefined) query = query.where('is_active', filter.isActive);
      }

      const users = await query.limit(first);

      return {
        edges: users.map((user: any) => ({
          node: user,
          cursor: Buffer.from(user.id).toString('base64')
        })),
        pageInfo: {
          hasNextPage: users.length === first,
          hasPreviousPage: !!after,
          startCursor: users.length > 0 ? Buffer.from(users[0].id).toString('base64') : null,
          endCursor: users.length > 0 ? Buffer.from(users[users.length - 1].id).toString('base64') : null,
          totalCount: await query.count()
        }
      };
    }
  },

  Mutation: {
    updateProfile: async (_: any, { input }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const [updatedUser] = await knex('users')
        .where('id', context.user.id)
        .update({
          first_name: input.firstName,
          last_name: input.lastName,
          display_name: input.displayName || `${input.firstName} ${input.lastName}`,
          bio: input.bio,
          phone: input.phone,
          updated_at: knex.fn.now()
        })
        .returning('*');

      return updatedUser;
    },

    updatePrivacySettings: async (_: any, { input }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const [updatedUser] = await knex('users')
        .where('id', context.user.id)
        .update({
          profile_visibility: input.profileVisibility,
          location_visibility: input.locationVisibility,
          contact_visibility: input.contactVisibility,
          searchable: input.searchable,
          updated_at: knex.fn.now()
        })
        .returning('*');

      return updatedUser;
    },

    uploadProfilePicture: async (_: any, { file }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      // File upload implementation would go here
      // For now, returning a placeholder URL
      const url = `https://storage.ocf.org/profiles/${context.user.id}/avatar.jpg`;

      await knex('users')
        .where('id', context.user.id)
        .update({
          profile_picture: url,
          updated_at: knex.fn.now()
        });

      return url;
    }
  },

  User: {
    crews: async (parent: any) => {
      return knex('crew_members')
        .join('crews', 'crews.id', 'crew_members.crew_id')
        .where('crew_members.user_id', parent.id)
        .where('crew_members.is_active', true)
        .select('crew_members.*', 'crews.*');
    },

    booths: async (parent: any) => {
      return knex('booth_assignments')
        .join('booths', 'booths.id', 'booth_assignments.booth_id')
        .where('booth_assignments.user_id', parent.id)
        .where('booth_assignments.is_active', true)
        .select('booth_assignments.*', 'booths.*');
    },

    parkingSpots: async (parent: any) => {
      return knex('parking_spots')
        .where('assigned_to', parent.id)
        .select('*');
    },

    campsites: async (parent: any) => {
      return knex('campsites')
        .where('assigned_to', parent.id)
        .select('*');
    },

    notifications: async (parent: any, { unreadOnly }: any) => {
      let query = knex('notifications')
        .where('user_id', parent.id)
        .orderBy('created_at', 'desc');

      if (unreadOnly) {
        query = query.where('is_read', false);
      }

      return query.select('*');
    }
  }
};