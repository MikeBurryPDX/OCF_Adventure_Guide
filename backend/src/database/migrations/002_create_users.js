exports.up = async function(knex) {
  // Create users table
  await knex.schema.createTable('users', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('email', 255).unique().notNullable();
    table.string('username', 100).unique();
    table.string('password_hash', 255);
    table.string('first_name', 100);
    table.string('last_name', 100);
    table.string('display_name', 200);
    table.string('phone', 20);

    // Role and staff type
    table.specificType('role', 'user_role').notNullable().defaultTo('guest');
    table.specificType('staff_type', 'staff_type');

    // Authentication
    table.boolean('email_verified').defaultTo(false);
    table.boolean('phone_verified').defaultTo(false);
    table.boolean('two_factor_enabled').defaultTo(false);
    table.string('two_factor_secret', 255);
    table.text('recovery_codes');

    // OAuth providers
    table.string('google_id', 255).unique();
    table.string('facebook_id', 255).unique();
    table.string('apple_id', 255).unique();

    // Privacy settings
    table.specificType('profile_visibility', 'privacy_level').defaultTo('public');
    table.specificType('location_visibility', 'privacy_level').defaultTo('crew_only');
    table.specificType('contact_visibility', 'privacy_level').defaultTo('private');
    table.boolean('searchable').defaultTo(true);

    // Profile
    table.text('bio');
    table.string('avatar_url', 500);
    table.jsonb('emergency_contact');
    table.jsonb('dietary_restrictions');
    table.jsonb('accessibility_needs');

    // Status
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_banned').defaultTo(false);
    table.timestamp('last_login_at');
    table.string('last_login_ip', 45);

    // Timestamps
    table.timestamps(true, true);

    // Indexes
    table.index('email');
    table.index('username');
    table.index('role');
    table.index('is_active');
  });

  // Create password reset tokens table
  await knex.schema.createTable('password_reset_tokens', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('token', 255).notNullable().unique();
    table.timestamp('expires_at').notNullable();
    table.boolean('used').defaultTo(false);
    table.timestamps(true, true);

    table.index('token');
    table.index('user_id');
  });

  // Create sessions table
  await knex.schema.createTable('sessions', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('token', 500).notNullable().unique();
    table.string('refresh_token', 500).unique();
    table.string('ip_address', 45);
    table.string('user_agent', 500);
    table.timestamp('expires_at').notNullable();
    table.timestamp('refresh_expires_at');
    table.boolean('is_active').defaultTo(true);
    table.timestamps(true, true);

    table.index('token');
    table.index('user_id');
    table.index('is_active');
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('sessions');
  await knex.schema.dropTableIfExists('password_reset_tokens');
  await knex.schema.dropTableIfExists('users');
};