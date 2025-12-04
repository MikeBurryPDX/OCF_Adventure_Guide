import knex from '../../database/db';
import { AppError } from '../../utils/errors';

export default {
  Query: {
    pois: async (_: any, { filter }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      let query = knex('pois').where('is_active', true);

      if (filter) {
        if (filter.category) query = query.where('category', filter.category);
        if (filter.isEmergency !== undefined) query = query.where('is_emergency', filter.isEmergency);
        if (filter.isAccessible !== undefined) query = query.where('is_accessible', filter.isAccessible);
        if (filter.isActive !== undefined) query = query.where('is_active', filter.isActive);
      }

      return query.select('*');
    },

    nearbyPOIs: async (_: any, { lat, lng, radius }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      // Use PostGIS to find nearby POIs
      const result = await knex.raw(`
        SELECT *,
          ST_Distance(
            location::geography,
            ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography
          ) as distance
        FROM pois
        WHERE ST_DWithin(
          location::geography,
          ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
          ?
        )
        AND is_active = true
        ORDER BY distance
      `, [lng, lat, lng, lat, radius]);

      return result.rows;
    }
  },

  Mutation: {
    createPOI: async (_: any, { input }: any, context: any) => {
      if (!context.user || !['staff', 'lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const [poi] = await knex('pois')
        .insert({
          name: input.name,
          description: input.description,
          category: input.category,
          location: knex.raw(`ST_GeomFromGeoJSON('${JSON.stringify(input.location)}')`),
          icon: input.icon,
          hours: input.hours,
          is_emergency: input.isEmergency || false,
          is_accessible: input.isAccessible || false,
          contact_phone: input.contactPhone,
          additional_info: input.additionalInfo,
          is_active: true
        })
        .returning('*');

      return poi;
    },

    updatePOI: async (_: any, { id, input }: any, context: any) => {
      if (!context.user || !['staff', 'lead', 'admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      const updates: any = {};
      if (input.name !== undefined) updates.name = input.name;
      if (input.description !== undefined) updates.description = input.description;
      if (input.category !== undefined) updates.category = input.category;
      if (input.location !== undefined) {
        updates.location = knex.raw(`ST_GeomFromGeoJSON('${JSON.stringify(input.location)}')`);
      }
      if (input.icon !== undefined) updates.icon = input.icon;
      if (input.hours !== undefined) updates.hours = input.hours;
      if (input.isEmergency !== undefined) updates.is_emergency = input.isEmergency;
      if (input.isAccessible !== undefined) updates.is_accessible = input.isAccessible;
      if (input.contactPhone !== undefined) updates.contact_phone = input.contactPhone;
      if (input.additionalInfo !== undefined) updates.additional_info = input.additionalInfo;
      if (input.isActive !== undefined) updates.is_active = input.isActive;

      updates.updated_at = knex.fn.now();

      const [updatedPOI] = await knex('pois')
        .where('id', id)
        .update(updates)
        .returning('*');

      return updatedPOI;
    },

    deletePOI: async (_: any, { id }: any, context: any) => {
      if (!context.user || !['admin', 'developer'].includes(context.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      await knex('pois')
        .where('id', id)
        .update({
          is_active: false,
          updated_at: knex.fn.now()
        });

      return true;
    }
  },

  POI: {
    location: async (parent: any) => {
      if (!parent.location) return null;

      // Convert PostGIS geometry to GeoJSON
      const result = await knex.raw(
        'SELECT ST_AsGeoJSON(location) as geojson FROM pois WHERE id = ?',
        [parent.id]
      );

      return result.rows[0]?.geojson ? JSON.parse(result.rows[0].geojson) : null;
    }
  }
};