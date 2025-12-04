exports.up = async function(knex) {
  // Create vendor_booths table
  await knex.schema.createTable('vendor_booths', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('booth_number', 50).notNullable().unique();
    table.string('name', 200).notNullable();
    table.text('description');

    // Owner information
    table.uuid('owner_id').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('crew_id').references('id').inTable('crews').onDelete('SET NULL');

    // Location - using regular coordinates instead of PostGIS
    table.float('location_lat');
    table.float('location_lng');
    table.jsonb('boundary'); // Array of {lat, lng} points for polygon
    table.string('zone', 100);
    table.string('row', 50);

    // Categories and features
    table.specificType('categories', 'text[]');
    table.specificType('products', 'text[]');
    table.specificType('amenities', 'text[]');
    table.boolean('is_food_vendor').defaultTo(false);
    table.boolean('has_electricity').defaultTo(false);
    table.boolean('has_water').defaultTo(false);
    table.boolean('wheelchair_accessible').defaultTo(true);

    // Hours and status
    table.jsonb('operating_hours');
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_open').defaultTo(false);
    table.date('fair_start_date');
    table.date('fair_end_date');

    // Contact
    table.string('email', 255);
    table.string('phone', 20);
    table.string('website', 500);
    table.jsonb('social_media');

    // Media
    table.string('logo_url', 500);
    table.string('banner_url', 500);
    table.specificType('photo_urls', 'text[]');

    // Ratings and reviews
    table.decimal('rating', 3, 2).defaultTo(0);
    table.integer('review_count').defaultTo(0);

    // Payment options
    table.boolean('accepts_cash').defaultTo(true);
    table.boolean('accepts_card').defaultTo(false);
    table.boolean('accepts_digital').defaultTo(false);

    table.timestamps(true, true);

    // Spatial and regular indexes
    table.index('booth_number');
    table.index('name');
    table.index('is_active');
    table.index('owner_id');
    table.index('crew_id');
  });

  // Add regular indexes for location fields
  // Note: We would use spatial indexes with PostGIS, but using regular indexes for lat/lng

  // Create booth_history table (immutable historical records)
  await knex.schema.createTable('booth_history', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('booth_id').notNullable().references('id').inTable('vendor_booths').onDelete('CASCADE');
    table.integer('year').notNullable();

    // Snapshot of booth data for that year
    table.string('booth_number', 50);
    table.string('name', 200);
    table.text('description');
    table.uuid('owner_id');
    table.uuid('crew_id');
    table.jsonb('snapshot'); // Complete data snapshot

    table.timestamps(true, true);

    table.unique(['booth_id', 'year']);
    table.index('booth_id');
    table.index('year');
  });

  // Create booth_staff table
  await knex.schema.createTable('booth_staff', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('booth_id').notNullable().references('id').inTable('vendor_booths').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.string('role', 100).defaultTo('staff');
    table.boolean('can_edit').defaultTo(false);
    table.boolean('can_manage_inventory').defaultTo(false);
    table.boolean('is_active').defaultTo(true);

    table.timestamps(true, true);

    table.unique(['booth_id', 'user_id']);
    table.index('booth_id');
    table.index('user_id');
  });

  // Create booth_products table
  await knex.schema.createTable('booth_products', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('booth_id').notNullable().references('id').inTable('vendor_booths').onDelete('CASCADE');

    table.string('name', 200).notNullable();
    table.text('description');
    table.string('category', 100);
    table.decimal('price', 10, 2);
    table.string('price_range', 50); // e.g., "$5-$15"
    table.boolean('is_available').defaultTo(true);
    table.string('image_url', 500);
    table.specificType('tags', 'text[]');
    table.boolean('is_featured').defaultTo(false);

    table.timestamps(true, true);

    table.index('booth_id');
    table.index('is_available');
    table.index('category');
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('booth_products');
  await knex.schema.dropTableIfExists('booth_staff');
  await knex.schema.dropTableIfExists('booth_history');
  await knex.schema.dropTableIfExists('vendor_booths');
};