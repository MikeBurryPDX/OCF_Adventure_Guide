exports.up = async function(knex) {
  // Create points_of_interest table
  await knex.schema.createTable('points_of_interest', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.text('description');
    table.string('category', 100).notNullable(); // 'stage', 'restroom', 'medical', 'info', 'atm', 'water', 'food', 'activity'

    // Location - using regular coordinates instead of PostGIS
    table.float('location_lat').notNullable();
    table.float('location_lng').notNullable();
    table.string('zone', 100);

    // Visibility and access
    table.specificType('visibility', 'privacy_level').defaultTo('public');
    table.boolean('wheelchair_accessible').defaultTo(true);
    table.boolean('is_emergency_resource').defaultTo(false);

    // Features
    table.jsonb('features'); // Flexible features based on category
    table.jsonb('operating_hours');
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_temporary').defaultTo(false);

    // Media
    table.string('icon_url', 500);
    table.string('photo_url', 500);

    table.timestamps(true, true);

    table.index('name');
    table.index('category');
    table.index('is_active');
    table.index('is_emergency_resource');
  });

  // Add regular indexes for location fields
  // Note: We would use spatial indexes with PostGIS, but using regular indexes for lat/lng
  await knex.raw('CREATE INDEX idx_points_of_interest_location ON points_of_interest (location_lat, location_lng)');

  // Create notifications table
  await knex.schema.createTable('notifications', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.string('type', 100).notNullable(); // 'crew_invite', 'application_status', 'announcement', 'alert', 'reminder'
    table.string('title', 500).notNullable();
    table.text('message').notNullable();
    table.jsonb('data'); // Additional structured data

    // Delivery channels
    table.boolean('send_email').defaultTo(false);
    table.boolean('send_sms').defaultTo(false);
    table.boolean('send_push').defaultTo(true);

    // Status
    table.boolean('is_read').defaultTo(false);
    table.timestamp('read_at');
    table.boolean('email_sent').defaultTo(false);
    table.timestamp('email_sent_at');
    table.boolean('sms_sent').defaultTo(false);
    table.timestamp('sms_sent_at');

    // Priority and scheduling
    table.string('priority', 20).defaultTo('normal'); // 'low', 'normal', 'high', 'urgent'
    table.timestamp('scheduled_for');
    table.timestamp('expires_at');

    table.timestamps(true, true);

    table.index('user_id');
    table.index('type');
    table.index('is_read');
    table.index('priority');
    table.index('created_at');
  });

  // Create announcements table
  await knex.schema.createTable('announcements', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('created_by').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.string('title', 500).notNullable();
    table.text('content').notNullable();
    table.string('type', 50).defaultTo('general'); // 'general', 'emergency', 'weather', 'schedule'
    table.string('priority', 20).defaultTo('normal');

    // Targeting
    table.specificType('target_roles', 'user_role[]');
    table.uuid('target_crew_id').references('id').inTable('crews').onDelete('CASCADE');
    table.string('target_zone', 100);

    // Display settings
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_pinned').defaultTo(false);
    table.timestamp('publish_at');
    table.timestamp('expires_at');

    // Location relevance - using regular coordinates instead of PostGIS
    table.float('relevant_location_lat');
    table.float('relevant_location_lng');
    table.integer('relevant_radius'); // meters

    table.timestamps(true, true);

    table.index('is_active');
    table.index('type');
    table.index('priority');
    table.index('publish_at');
  });

  // Create vendor_reviews table (specific to vendor booths)
  await knex.schema.createTable('vendor_reviews', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('booth_id').references('id').inTable('vendor_booths').onDelete('CASCADE');

    table.integer('rating').notNullable().checkBetween([1, 5]);
    table.text('comment');
    table.specificType('tags', 'text[]');

    // Moderation
    table.boolean('is_verified').defaultTo(false);
    table.boolean('is_flagged').defaultTo(false);
    table.boolean('is_hidden').defaultTo(false);
    table.uuid('moderated_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('moderated_at');

    // Response from vendor
    table.text('vendor_response');
    table.uuid('response_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('response_at');

    // Helpful votes
    table.integer('helpful_count').defaultTo(0);
    table.integer('not_helpful_count').defaultTo(0);

    table.timestamps(true, true);

    table.index('booth_id');
    table.index('user_id');
    table.index('rating');
    table.index('is_verified');
    table.index('created_at');
  });

  // Create audit_logs table
  await knex.schema.createTable('audit_logs', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL');

    table.string('action', 100).notNullable();
    table.string('entity_type', 100).notNullable();
    table.uuid('entity_id');
    table.jsonb('old_values');
    table.jsonb('new_values');
    table.jsonb('metadata');

    table.string('ip_address', 45);
    table.string('user_agent', 500);

    table.timestamp('created_at').defaultTo(knex.fn.now());

    table.index('user_id');
    table.index('entity_type');
    table.index('entity_id');
    table.index('action');
    table.index('created_at');
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('audit_logs');
  await knex.schema.dropTableIfExists('vendor_reviews');
  await knex.schema.dropTableIfExists('announcements');
  await knex.schema.dropTableIfExists('notifications');
  await knex.schema.dropTableIfExists('points_of_interest');
};