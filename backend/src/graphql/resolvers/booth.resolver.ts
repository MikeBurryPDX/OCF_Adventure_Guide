import knex from '../../database/db';
import { AppError } from '../../utils/errors';

export default {
  Query: {
    booth: async (_: any, { id }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const booth = await knex('booths')
        .where('id', id)
        .first();

      if (!booth) {
        throw new AppError('Booth not found', 404);
      }

      return booth;
    },

    booths: async (_: any, { filter }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      let query = knex('booths').where('is_active', true);

      if (filter) {
        if (filter.category) query = query.where('category', filter.category);
        if (filter.subcategory) query = query.where('subcategory', filter.subcategory);
        if (filter.crew) query = query.where('crew_id', filter.crew);
        if (filter.isActive !== undefined) query = query.where('is_active', filter.isActive);
      }

      return query.select('*');
    },

    myBooths: async (_: any, __: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      return knex('booth_assignments')
        .join('booths', 'booths.id', 'booth_assignments.booth_id')
        .where('booth_assignments.user_id', context.user.id)
        .where('booth_assignments.is_active', true)
        .select('booth_assignments.*', 'booths.*');
    }
  },

  Mutation: {
    createBooth: async (_: any, { input }: any, context: any) => {
      if (!context.user || !['staff', 'lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const [booth] = await knex('booths')
        .insert({
          name: input.name,
          description: input.description,
          category: input.category,
          subcategory: input.subcategory,
          booth_number: input.boothNumber,
          location: input.location ? knex.raw(`ST_GeomFromGeoJSON('${JSON.stringify(input.location)}')`) : null,
          size: input.size,
          power_available: input.powerAvailable || false,
          water_available: input.waterAvailable || false,
          is_accessible: input.isAccessible || false,
          max_occupancy: input.maxOccupancy,
          setup_instructions: input.setupInstructions,
          teardown_instructions: input.teardownInstructions,
          special_requirements: input.specialRequirements,
          contact_email: input.contactEmail,
          contact_phone: input.contactPhone,
          hours: input.hours,
          website: input.website,
          social_media: input.socialMedia,
          is_active: true
        })
        .returning('*');

      return booth;
    },

    updateBooth: async (_: any, { id, input }: any, context: any) => {
      if (!context.user || !['staff', 'lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const updates: any = {};
      if (input.name !== undefined) updates.name = input.name;
      if (input.description !== undefined) updates.description = input.description;
      if (input.category !== undefined) updates.category = input.category;
      if (input.subcategory !== undefined) updates.subcategory = input.subcategory;
      if (input.location !== undefined) {
        updates.location = knex.raw(`ST_GeomFromGeoJSON('${JSON.stringify(input.location)}')`);
      }
      if (input.size !== undefined) updates.size = input.size;
      if (input.powerAvailable !== undefined) updates.power_available = input.powerAvailable;
      if (input.waterAvailable !== undefined) updates.water_available = input.waterAvailable;
      if (input.isAccessible !== undefined) updates.is_accessible = input.isAccessible;
      if (input.maxOccupancy !== undefined) updates.max_occupancy = input.maxOccupancy;
      if (input.setupInstructions !== undefined) updates.setup_instructions = input.setupInstructions;
      if (input.teardownInstructions !== undefined) updates.teardown_instructions = input.teardownInstructions;
      if (input.specialRequirements !== undefined) updates.special_requirements = input.specialRequirements;
      if (input.contactEmail !== undefined) updates.contact_email = input.contactEmail;
      if (input.contactPhone !== undefined) updates.contact_phone = input.contactPhone;
      if (input.hours !== undefined) updates.hours = input.hours;
      if (input.website !== undefined) updates.website = input.website;
      if (input.socialMedia !== undefined) updates.social_media = input.socialMedia;
      if (input.isActive !== undefined) updates.is_active = input.isActive;

      updates.updated_at = knex.fn.now();

      const [updatedBooth] = await knex('booths')
        .where('id', id)
        .update(updates)
        .returning('*');

      return updatedBooth;
    },

    assignBooth: async (_: any, { boothId, userId, year }: any, context: any) => {
      if (!context.user || !['lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const currentYear = year || new Date().getFullYear();

      // Check if booth exists
      const booth = await knex('booths')
        .where('id', boothId)
        .first();

      if (!booth) {
        throw new AppError('Booth not found', 404);
      }

      // Deactivate any existing assignments for this booth and year
      await knex('booth_assignments')
        .where('booth_id', boothId)
        .where('year', currentYear)
        .update({ is_active: false });

      // Create new assignment
      const [assignment] = await knex('booth_assignments')
        .insert({
          booth_id: boothId,
          user_id: userId,
          year: currentYear,
          start_date: new Date(`${currentYear}-06-01`), // Fair typically in summer
          end_date: new Date(`${currentYear}-08-31`),
          is_active: true
        })
        .returning('*');

      return assignment;
    },

    requestBoothVendor: async (_: any, { boothId, message }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const booth = await knex('booths')
        .where('id', boothId)
        .first();

      if (!booth) {
        throw new AppError('Booth not found', 404);
      }

      const [request] = await knex('registration_requests')
        .insert({
          type: 'booth_vendor',
          status: 'pending',
          request_data: JSON.stringify({ boothId, message }),
          requester_id: context.user.id,
          booth_id: boothId
        })
        .returning('*');

      return request;
    }
  },

  Booth: {
    crew: async (parent: any) => {
      if (!parent.crew_id) return null;
      return knex('crews')
        .where('id', parent.crew_id)
        .first();
    },

    assignments: async (parent: any) => {
      return knex('booth_assignments')
        .where('booth_id', parent.id)
        .orderBy('year', 'desc')
        .select('*');
    },

    currentVendor: async (parent: any) => {
      const currentYear = new Date().getFullYear();
      const assignment = await knex('booth_assignments')
        .where('booth_id', parent.id)
        .where('year', currentYear)
        .where('is_active', true)
        .first();

      if (!assignment) return null;

      return knex('users')
        .where('id', assignment.user_id)
        .first();
    },

    location: async (parent: any) => {
      if (!parent.location) return null;

      // Convert PostGIS geometry to GeoJSON
      const result = await knex.raw(
        'SELECT ST_AsGeoJSON(location) as geojson FROM booths WHERE id = ?',
        [parent.id]
      );

      return result.rows[0]?.geojson ? JSON.parse(result.rows[0].geojson) : null;
    }
  },

  BoothAssignment: {
    booth: async (parent: any) => {
      return knex('booths')
        .where('id', parent.booth_id)
        .first();
    },

    user: async (parent: any) => {
      return knex('users')
        .where('id', parent.user_id)
        .first();
    }
  }
};