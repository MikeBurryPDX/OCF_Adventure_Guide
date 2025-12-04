/**
 * Migration: Add Amenities & Real-time Status Tracking
 * Implements amenity tracking for showers, restrooms, water stations from ERD-006
 */

exports.up = async function(knex) {
  // Create amenity type enum
  await knex.raw(`
    CREATE TYPE amenity_type AS ENUM (
      'shower',
      'restroom',
      'water',
      'first_aid',
      'info_booth',
      'lost_found',
      'charging_station'
    );
  `);

  // Create amenity status enum
  await knex.raw(`
    CREATE TYPE amenity_status AS ENUM (
      'available',
      'busy',
      'maintenance',
      'closed'
    );
  `);

  // Create issue type enum
  await knex.raw(`
    CREATE TYPE issue_type AS ENUM (
      'dirty',
      'broken',
      'no_supplies',
      'other'
    );
  `);

  // Create Amenities table
  await knex.schema.createTable('amenities', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.specificType('type', 'amenity_type').notNullable();
    table.string('subtype', 50); // 'ADA', 'family', 'portable', etc.
    table.string('name', 200); // Optional friendly name

    // Location
    table.float('location_lat').notNullable();
    table.float('location_lng').notNullable();
    table.string('nearest_landmark', 200);
    table.uuid('managed_by_crew_id').references('id').inTable('crews').onDelete('SET NULL');

    // Status
    table.specificType('status', 'amenity_status').defaultTo('available');
    table.integer('wait_time_minutes');
    table.timestamp('last_status_update').defaultTo(knex.fn.now());
    table.uuid('status_reporter_id').references('id').inTable('users').onDelete('SET NULL');

    // Features
    table.specificType('features', 'text[]'); // ['hot_water', 'ADA_accessible', 'baby_changing', etc.]
    table.integer('capacity'); // Number of stalls/stations
    table.integer('current_occupancy').defaultTo(0);

    // Schedule
    table.jsonb('hours'); // Operating hours
    table.jsonb('peak_times'); // Expected busy periods

    // Maintenance
    table.timestamp('last_cleaned');
    table.timestamp('next_scheduled_maintenance');
    table.integer('cleanliness_rating').defaultTo(5); // 1-5 scale

    // Metadata
    table.jsonb('metadata');
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_temporary').defaultTo(false); // For portable units

    table.timestamps(true, true);

    table.index('type');
    table.index('status');
    table.index('is_active');
    table.index(['location_lat', 'location_lng']);
  });

  // Create Amenity Status History table (for tracking changes)
  await knex.schema.createTable('amenity_status_history', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('amenity_id').notNullable().references('id').inTable('amenities').onDelete('CASCADE');

    table.specificType('status', 'amenity_status').notNullable();
    table.integer('wait_time_minutes');
    table.integer('occupancy');
    table.uuid('reported_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('reported_at').defaultTo(knex.fn.now());

    table.jsonb('metadata'); // Additional context

    table.timestamps(true, true);

    table.index('amenity_id');
    table.index('reported_at');
  });

  // Create Issue Reports table
  await knex.schema.createTable('amenity_issue_reports', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('amenity_id').notNullable().references('id').inTable('amenities').onDelete('CASCADE');

    table.uuid('reporter_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.specificType('issue_type', 'issue_type').notNullable();
    table.text('description');
    table.specificType('photo_urls', 'text[]');

    table.timestamp('reported_at').defaultTo(knex.fn.now());
    table.boolean('resolved').defaultTo(false);
    table.timestamp('resolved_at');
    table.uuid('resolved_by').references('id').inTable('users').onDelete('SET NULL');
    table.text('resolution_notes');

    table.enum('priority', ['low', 'medium', 'high', 'urgent']).defaultTo('medium');

    table.timestamps(true, true);

    table.index('amenity_id');
    table.index('reporter_id');
    table.index('resolved');
    table.index('reported_at');
  });

  // Create Wait Queue table (for shower reservations)
  await knex.schema.createTable('amenity_wait_queue', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('amenity_id').notNullable().references('id').inTable('amenities').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.integer('position').notNullable();
    table.timestamp('joined_at').defaultTo(knex.fn.now());
    table.timestamp('estimated_time');
    table.timestamp('notified_at');
    table.timestamp('expired_at');

    table.enum('status', ['waiting', 'notified', 'active', 'completed', 'expired', 'cancelled'])
      .defaultTo('waiting');

    table.timestamps(true, true);

    table.unique(['amenity_id', 'user_id', 'status']); // User can only be in queue once per amenity
    table.index('amenity_id');
    table.index('user_id');
    table.index('status');
    table.index('position');
  });

  // Create Food Vendor Hours table
  await knex.schema.createTable('vendor_hours', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('vendor_id').references('id').inTable('vendor_entities').onDelete('CASCADE');
    table.uuid('booth_id').references('id').inTable('vendor_booths').onDelete('CASCADE');

    // Schedule
    table.jsonb('regular_hours').notNullable(); // {monday: [{open: "10:00", close: "18:00"}], ...}
    table.jsonb('special_hours'); // Date-specific overrides

    // Current status
    table.enum('current_status', ['open', 'closing_soon', 'closed', 'sold_out']).defaultTo('closed');
    table.time('opens_at');
    table.time('closes_at');
    table.boolean('is_late_night').defaultTo(false); // Open past 10pm

    // Real-time info
    table.integer('queue_time_minutes');
    table.specificType('popular_items', 'text[]');
    table.specificType('dietary_options', 'text[]'); // ['vegan', 'gluten_free', etc.]
    table.boolean('accepts_cash').defaultTo(true);
    table.boolean('accepts_card').defaultTo(false);

    // Metadata
    table.jsonb('metadata');
    table.timestamp('last_updated').defaultTo(knex.fn.now());

    table.timestamps(true, true);

    table.index('vendor_id');
    table.index('booth_id');
    table.index('current_status');
    table.index('is_late_night');
  });

  // Create Visitor Journeys table
  await knex.schema.createTable('visitor_journeys', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable(); // e.g., "First Timer's Essential Route"
    table.text('description');

    // Route (stored as JSON array of coordinates)
    table.jsonb('path'); // Array of {lat, lng} points
    table.integer('total_distance_meters');
    table.integer('estimated_time_minutes');

    // Characteristics
    table.enum('difficulty', ['easy', 'moderate', 'adventurous']).defaultTo('easy');
    table.enum('best_time', ['morning', 'afternoon', 'evening', 'night']);
    table.enum('crowd_level', ['low', 'medium', 'high']);
    table.boolean('accessibility_friendly').defaultTo(false);

    // Content
    table.specificType('highlight_ids', 'uuid[]'); // POI IDs along route
    table.jsonb('photo_spots'); // Array of {lat, lng} points
    table.text('insider_tips');

    // Usage
    table.integer('completion_count').defaultTo(0);
    table.float('average_rating');
    table.specificType('recommended_for', 'text[]'); // ['first_timers', 'families', etc.]

    // Metadata
    table.jsonb('waypoints'); // Detailed waypoint information
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_featured').defaultTo(false);

    table.timestamps(true, true);

    table.index('is_active');
    table.index('is_featured');
    table.index('difficulty');
  });

  // Create Quick Routes table (for staff navigation)
  await knex.schema.createTable('quick_routes', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200);

    table.jsonb('path').notNullable(); // Array of {lat, lng} points
    table.string('from_type', 50); // e.g., 'campground'
    table.string('to_type', 50); // e.g., 'shower'

    table.integer('distance_meters');
    table.integer('estimated_time_minutes');

    table.enum('accessibility', ['walking', 'cart_accessible', 'emergency_vehicle'])
      .defaultTo('walking');
    table.enum('lighting', ['well_lit', 'partial', 'dark']);
    table.specificType('conditions', 'text[]'); // ['muddy_when_wet', 'crowded_peak_times']

    // Restrictions
    table.boolean('staff_only').defaultTo(false);
    table.jsonb('available_hours');

    table.timestamps(true, true);

    table.index('from_type');
    table.index('to_type');
    table.index('staff_only');
  });

  // Add amenity proximity to crews/campsites
  // NOTE: Commented out as crew_campsites table doesn't exist - should be 'campsites' instead
  // await knex.schema.alterTable('crew_campsites', table => {
  //   table.jsonb('nearest_amenities'); // {shower: {id, distance, walk_time}, restroom: {...}}
  //   table.boolean('has_private_facilities').defaultTo(false);
  // });

  // Create function to find nearest amenities (using Haversine formula for distance)
  await knex.raw(`
    CREATE OR REPLACE FUNCTION find_nearest_amenities(
      from_lat float,
      from_lng float,
      amenity_type_filter amenity_type DEFAULT NULL,
      max_distance_meters integer DEFAULT 1000
    )
    RETURNS TABLE (
      amenity_id uuid,
      type amenity_type,
      name text,
      distance_meters float,
      walking_time_minutes integer,
      status amenity_status,
      wait_time_minutes integer
    ) AS $$
    BEGIN
      RETURN QUERY
      SELECT
        a.id as amenity_id,
        a.type,
        a.name,
        -- Haversine formula for distance calculation
        6371000 * acos(
          cos(radians(from_lat)) * cos(radians(a.location_lat)) *
          cos(radians(a.location_lng) - radians(from_lng)) +
          sin(radians(from_lat)) * sin(radians(a.location_lat))
        ) as distance_meters,
        CEIL(
          6371000 * acos(
            cos(radians(from_lat)) * cos(radians(a.location_lat)) *
            cos(radians(a.location_lng) - radians(from_lng)) +
            sin(radians(from_lat)) * sin(radians(a.location_lat))
          ) / 80.0
        )::integer as walking_time_minutes,
        a.status,
        a.wait_time_minutes
      FROM amenities a
      WHERE a.is_active = true
        AND (amenity_type_filter IS NULL OR a.type = amenity_type_filter)
        AND 6371000 * acos(
          cos(radians(from_lat)) * cos(radians(a.location_lat)) *
          cos(radians(a.location_lng) - radians(from_lng)) +
          sin(radians(from_lat)) * sin(radians(a.location_lat))
        ) <= max_distance_meters
      ORDER BY distance_meters
      LIMIT 5;
    END;
    $$ LANGUAGE plpgsql;
  `);

  // Create view for amenity availability
  await knex.raw(`
    CREATE OR REPLACE VIEW amenity_availability AS
    SELECT
      a.*,
      CASE
        WHEN a.status = 'available' AND COALESCE(a.wait_time_minutes, 0) < 5 THEN 'immediate'
        WHEN a.status = 'available' AND a.wait_time_minutes < 15 THEN 'short_wait'
        WHEN a.status = 'available' THEN 'long_wait'
        WHEN a.status = 'busy' THEN 'busy'
        ELSE 'unavailable'
      END as availability_level,
      COUNT(wq.id) FILTER (WHERE wq.status = 'waiting') as queue_length
    FROM amenities a
    LEFT JOIN amenity_wait_queue wq ON a.id = wq.amenity_id
    GROUP BY a.id;
  `);

  // Create indexes for performance
  await knex.raw(`
    CREATE INDEX idx_amenity_type_status ON amenities(type, status, is_active);
    CREATE INDEX idx_amenity_wait_time ON amenities(wait_time_minutes) WHERE status = 'available';
    CREATE INDEX idx_vendor_hours_status ON vendor_hours(current_status, is_late_night);
    CREATE INDEX idx_issue_reports_unresolved ON amenity_issue_reports(amenity_id, resolved, priority);
  `);
};

exports.down = async function(knex) {
  // Drop views and functions
  await knex.raw('DROP VIEW IF EXISTS amenity_availability');
  await knex.raw('DROP FUNCTION IF EXISTS find_nearest_amenities');

  // Drop indexes
  await knex.raw('DROP INDEX IF EXISTS idx_amenity_type_status');
  await knex.raw('DROP INDEX IF EXISTS idx_amenity_wait_time');
  await knex.raw('DROP INDEX IF EXISTS idx_vendor_hours_status');
  await knex.raw('DROP INDEX IF EXISTS idx_issue_reports_unresolved');

  // Remove columns from crew_campsites
  // NOTE: Commented out as crew_campsites table doesn't exist
  // await knex.schema.alterTable('crew_campsites', table => {
  //   table.dropColumn('nearest_amenities');
  //   table.dropColumn('has_private_facilities');
  // });

  // Drop tables in reverse order
  await knex.schema.dropTableIfExists('quick_routes');
  await knex.schema.dropTableIfExists('visitor_journeys');
  await knex.schema.dropTableIfExists('vendor_hours');
  await knex.schema.dropTableIfExists('amenity_wait_queue');
  await knex.schema.dropTableIfExists('amenity_issue_reports');
  await knex.schema.dropTableIfExists('amenity_status_history');
  await knex.schema.dropTableIfExists('amenities');

  // Drop enums
  await knex.raw('DROP TYPE IF EXISTS issue_type');
  await knex.raw('DROP TYPE IF EXISTS amenity_status');
  await knex.raw('DROP TYPE IF EXISTS amenity_type');
};