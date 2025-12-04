exports.up = async function(knex) {
  // Create crews table
  await knex.schema.createTable('crews', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable().unique();
    table.string('code', 50).unique();
    table.text('description');
    table.string('category', 100);

    // Contact info
    table.string('email', 255);
    table.string('phone', 20);
    table.string('website', 500);

    // Leadership
    table.uuid('lead_id').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('co_lead_id').references('id').inTable('users').onDelete('SET NULL');

    // Settings
    table.integer('max_members').defaultTo(50);
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_recruiting').defaultTo(false);
    table.specificType('visibility', 'privacy_level').defaultTo('public');
    table.boolean('requires_approval').defaultTo(true);

    // Metadata
    table.jsonb('meeting_info');
    table.jsonb('requirements');
    table.jsonb('benefits');
    table.string('logo_url', 500);
    table.string('banner_url', 500);

    // Stats
    table.integer('member_count').defaultTo(0);
    table.integer('year_founded');

    table.timestamps(true, true);

    table.index('name');
    table.index('code');
    table.index('is_active');
    table.index('is_recruiting');
  });

  // Create crew_members table
  await knex.schema.createTable('crew_members', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('crew_id').notNullable().references('id').inTable('crews').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // Member info
    table.string('role', 100).defaultTo('member');
    table.specificType('status', 'approval_status').defaultTo('approved');
    table.timestamp('joined_at').defaultTo(knex.fn.now());
    table.timestamp('left_at');
    table.integer('years_active').defaultTo(1);

    // Permissions
    table.boolean('can_edit_crew').defaultTo(false);
    table.boolean('can_manage_members').defaultTo(false);
    table.boolean('can_send_announcements').defaultTo(false);

    // Activity
    table.integer('hours_contributed').defaultTo(0);
    table.integer('shifts_completed').defaultTo(0);
    table.jsonb('badges');
    table.text('notes');

    table.timestamps(true, true);

    // Ensure unique membership
    table.unique(['crew_id', 'user_id']);

    table.index('crew_id');
    table.index('user_id');
    table.index('status');
    table.index('joined_at');
  });

  // Create crew_applications table
  await knex.schema.createTable('crew_applications', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('crew_id').notNullable().references('id').inTable('crews').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.text('message');
    table.jsonb('answers'); // For crew-specific questions
    table.specificType('status', 'approval_status').defaultTo('pending');

    table.uuid('reviewed_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('reviewed_at');
    table.text('review_notes');

    table.timestamps(true, true);

    table.index('crew_id');
    table.index('user_id');
    table.index('status');
  });

  // Create crew_invitations table
  await knex.schema.createTable('crew_invitations', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('crew_id').notNullable().references('id').inTable('crews').onDelete('CASCADE');
    table.uuid('invited_by').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.string('email', 255).notNullable();
    table.string('token', 255).notNullable().unique();
    table.string('role', 100).defaultTo('member');
    table.text('message');

    table.timestamp('expires_at').notNullable();
    table.boolean('accepted').defaultTo(false);
    table.uuid('accepted_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('accepted_at');

    table.timestamps(true, true);

    table.index('token');
    table.index('crew_id');
    table.index('email');
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('crew_invitations');
  await knex.schema.dropTableIfExists('crew_applications');
  await knex.schema.dropTableIfExists('crew_members');
  await knex.schema.dropTableIfExists('crews');
};