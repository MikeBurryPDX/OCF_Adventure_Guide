exports.up = async function(knex) {
  // Create parking_areas table
  await knex.schema.createTable('parking_areas', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('code', 50).unique();
    table.text('description');

    // Location - using regular coordinates instead of PostGIS
    table.jsonb('boundary'); // Array of {lat, lng} points for polygon
    table.float('entrance_point_lat');
    table.float('entrance_point_lng');

    // Capacity
    table.integer('total_spaces').defaultTo(0);
    table.integer('occupied_spaces').defaultTo(0);
    table.integer('reserved_spaces').defaultTo(0);
    table.integer('handicap_spaces').defaultTo(0);

    // Type and access
    table.string('type', 50); // 'public', 'staff', 'vendor', 'handicap', 'vip'
    table.specificType('visibility', 'privacy_level').defaultTo('public');
    table.boolean('requires_permit').defaultTo(false);
    table.decimal('daily_rate', 10, 2).defaultTo(0);

    // Features
    table.boolean('has_lighting').defaultTo(false);
    table.boolean('has_security').defaultTo(false);
    table.boolean('has_shuttle').defaultTo(false);
    table.string('surface_type', 50); // 'paved', 'gravel', 'grass'

    // Status
    table.boolean('is_open').defaultTo(true);
    table.boolean('is_full').defaultTo(false);
    table.jsonb('operating_hours');
    table.text('directions');

    table.timestamps(true, true);

    table.index('name');
    table.index('code');
    table.index('type');
    table.index('is_open');
  });

  // Add regular indexes for location fields
  // Note: We would use spatial indexes with PostGIS, but using regular indexes for lat/lng

  // Create parking_reservations table
  await knex.schema.createTable('parking_reservations', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('parking_area_id').notNullable().references('id').inTable('parking_areas').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.string('vehicle_license', 50);
    table.string('vehicle_make', 100);
    table.string('vehicle_model', 100);
    table.string('vehicle_color', 50);

    table.date('start_date').notNullable();
    table.date('end_date').notNullable();
    table.string('space_number', 50);
    table.string('permit_number', 100);

    table.specificType('status', 'approval_status').defaultTo('pending');
    table.decimal('amount_paid', 10, 2).defaultTo(0);
    table.text('notes');

    table.timestamps(true, true);

    table.index('parking_area_id');
    table.index('user_id');
    table.index('status');
    table.index(['start_date', 'end_date']);
  });

  // Create campsites table
  await knex.schema.createTable('campsites', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('code', 50).unique();
    table.text('description');

    // Location - using regular coordinates instead of PostGIS
    table.float('location_lat');
    table.float('location_lng');
    table.jsonb('boundary'); // Array of {lat, lng} points for polygon
    table.string('zone', 100);
    table.string('section', 100);

    // Type and capacity
    table.string('type', 50); // 'tent', 'rv', 'cabin', 'group'
    table.specificType('visibility', 'privacy_level').defaultTo('staff_only');
    table.integer('max_occupancy').defaultTo(4);
    table.integer('max_tents').defaultTo(1);
    table.integer('max_vehicles').defaultTo(1);

    // Features
    table.boolean('has_power').defaultTo(false);
    table.boolean('has_water').defaultTo(false);
    table.boolean('has_sewer').defaultTo(false);
    table.boolean('has_shade').defaultTo(false);
    table.boolean('has_fire_pit').defaultTo(false);
    table.boolean('has_picnic_table').defaultTo(false);
    table.boolean('wheelchair_accessible').defaultTo(false);

    // Nearby amenities (distances in meters)
    table.integer('distance_to_restroom');
    table.integer('distance_to_water');
    table.integer('distance_to_parking');
    table.integer('distance_to_stage');

    // Assignment
    table.uuid('assigned_to_user').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('assigned_to_crew').references('id').inTable('crews').onDelete('SET NULL');
    table.boolean('is_reserved').defaultTo(false);
    table.boolean('is_available').defaultTo(true);

    // Photos
    table.specificType('photo_urls', 'text[]');

    table.timestamps(true, true);

    table.index('name');
    table.index('code');
    table.index('type');
    table.index('zone');
    table.index('is_available');
  });

  // Add regular indexes for location fields
  // Note: We would use spatial indexes with PostGIS, but using regular indexes for lat/lng

  // Create campsite_reservations table
  await knex.schema.createTable('campsite_reservations', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('campsite_id').notNullable().references('id').inTable('campsites').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('crew_id').references('id').inTable('crews').onDelete('SET NULL');

    table.date('check_in_date').notNullable();
    table.date('check_out_date').notNullable();
    table.integer('num_occupants').defaultTo(1);
    table.integer('num_tents').defaultTo(1);
    table.integer('num_vehicles').defaultTo(0);

    table.specificType('status', 'approval_status').defaultTo('pending');
    table.uuid('approved_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('approved_at');

    table.text('special_requests');
    table.text('notes');

    table.timestamps(true, true);

    table.index('campsite_id');
    table.index('user_id');
    table.index('crew_id');
    table.index('status');
    table.index(['check_in_date', 'check_out_date']);
  });

  // Create campsite_history table
  await knex.schema.createTable('campsite_history', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('campsite_id').notNullable().references('id').inTable('campsites').onDelete('CASCADE');
    table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('crew_id').references('id').inTable('crews').onDelete('SET NULL');

    table.integer('year').notNullable();
    table.date('check_in_date');
    table.date('check_out_date');
    table.jsonb('snapshot'); // Complete data snapshot

    table.timestamps(true, true);

    table.index('campsite_id');
    table.index('year');
    table.index('user_id');
    table.index('crew_id');
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('campsite_history');
  await knex.schema.dropTableIfExists('campsite_reservations');
  await knex.schema.dropTableIfExists('campsites');
  await knex.schema.dropTableIfExists('parking_reservations');
  await knex.schema.dropTableIfExists('parking_areas');
};