exports.up = async function(knex) {
  // Step 1: Add new roles to the user_role enum
  // Create new enum with additional roles
  await knex.raw(`
    CREATE TYPE user_role_new AS ENUM (
      'guest',
      'visitor',
      'staff',
      'lead',
      'admin',
      'developer',
      'staff_admin',
      'vendor_admin',
      'entertainment_admin'
    );
  `);

  // Remove the default temporarily to avoid casting issues
  await knex.raw(`ALTER TABLE users ALTER COLUMN role DROP DEFAULT;`);

  // Update existing roles to new enum
  await knex.raw(`
    ALTER TABLE users
      ALTER COLUMN role TYPE user_role_new
      USING role::text::user_role_new;
  `);

  // Re-add the default with the new type
  await knex.raw(`ALTER TABLE users ALTER COLUMN role SET DEFAULT 'guest'::user_role_new;`);

  // Handle any columns that use user_role[] array type
  await knex.raw(`
    ALTER TABLE announcements
    ALTER COLUMN target_roles TYPE user_role_new[]
    USING target_roles::text[]::user_role_new[];
  `);

  // Drop old enum and rename new one
  await knex.raw('DROP TYPE user_role CASCADE;');
  await knex.raw('ALTER TYPE user_role_new RENAME TO user_role;');

  // Step 2: Add suspension fields to users table
  await knex.schema.alterTable('users', table => {
    table.boolean('is_suspended').defaultTo(false);
    table.timestamp('suspended_at');
    table.uuid('suspended_by').references('id').inTable('users').onDelete('SET NULL');
    table.text('suspension_reason');
  });

  // Step 3: Create team_type enum
  await knex.raw(`
    CREATE TYPE team_type AS ENUM (
      'staff',
      'vendor',
      'entertainment'
    );
  `);

  // Step 4: Create teams table
  await knex.schema.createTable('teams', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('code', 50).unique();
    table.text('description');
    table.specificType('type', 'team_type').notNullable();

    // Team details
    table.string('category', 100); // e.g., 'Security', 'Medical', 'Food', 'Crafts'
    table.string('email', 255);
    table.string('phone', 20);
    table.string('website', 500);

    // Settings
    table.integer('max_crews').defaultTo(10);
    table.integer('max_members_per_crew').defaultTo(30);
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_recruiting').defaultTo(false);
    table.boolean('requires_approval').defaultTo(true);

    // Metadata
    table.jsonb('schedule'); // Shift schedules, hours, etc.
    table.jsonb('locations'); // Areas of responsibility
    table.jsonb('requirements');
    table.jsonb('benefits');
    table.string('logo_url', 500);
    table.string('banner_url', 500);

    // Stats
    table.integer('crew_count').defaultTo(0);
    table.integer('total_member_count').defaultTo(0);

    table.timestamps(true, true);

    table.index('name');
    table.index('type');
    table.index('is_active');
  });

  // Step 5: Create team_members table (users can be in multiple teams)
  await knex.schema.createTable('team_members', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('team_id').notNullable().references('id').inTable('teams').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // Member info
    table.string('role', 100).defaultTo('member'); // 'lead', 'co-lead', 'member'
    table.specificType('status', 'approval_status').defaultTo('approved');
    table.timestamp('joined_at').defaultTo(knex.fn.now());
    table.timestamp('left_at');

    // Permissions at team level
    table.boolean('can_manage_crews').defaultTo(false);
    table.boolean('can_approve_members').defaultTo(false);
    table.boolean('can_send_team_announcements').defaultTo(false);

    // Activity tracking
    table.integer('seasons_active').defaultTo(1);
    table.jsonb('past_crews'); // History of crews within this team

    table.timestamps(true, true);

    // User can be in multiple teams but unique per team
    table.unique(['team_id', 'user_id']);

    table.index('team_id');
    table.index('user_id');
    table.index('status');
    table.index('role');
  });

  // Step 6: Add team_id to crews table (crews belong to teams)
  await knex.schema.alterTable('crews', table => {
    table.uuid('team_id').references('id').inTable('teams').onDelete('CASCADE');
    table.index('team_id');

    // Add shift information for crews
    table.jsonb('shift_info'); // { start_time, end_time, days, location }
    table.string('crew_type', 50); // 'roamer', 'stationary', 'backup', etc.
  });

  // Step 7: Update crew_members table to enforce one-crew-per-team rule
  await knex.schema.alterTable('crew_members', table => {
    // Add team_id for easier constraint checking
    table.uuid('team_id').references('id').inTable('teams').onDelete('CASCADE');
    table.index('team_id');
  });

  // Step 8: Create unique constraint for one crew per team per user
  // This will be enforced in application logic since it's complex
  // We'll add a trigger to validate this

  await knex.raw(`
    CREATE OR REPLACE FUNCTION check_one_crew_per_team()
    RETURNS TRIGGER AS $$
    DECLARE
      existing_crew_count INTEGER;
      new_team_id UUID;
    BEGIN
      -- Get the team_id for the new crew
      SELECT team_id INTO new_team_id FROM crews WHERE id = NEW.crew_id;

      -- If crew doesn't belong to a team, allow it (legacy support)
      IF new_team_id IS NULL THEN
        RETURN NEW;
      END IF;

      -- Check if user is already in another crew in the same team
      SELECT COUNT(*) INTO existing_crew_count
      FROM crew_members cm
      JOIN crews c ON cm.crew_id = c.id
      WHERE cm.user_id = NEW.user_id
        AND c.team_id = new_team_id
        AND cm.crew_id != NEW.crew_id
        AND cm.status = 'approved'
        AND (cm.left_at IS NULL OR cm.left_at > NOW());

      IF existing_crew_count > 0 THEN
        RAISE EXCEPTION 'User can only be in one crew per team';
      END IF;

      -- Update the team_id in crew_members for easier querying
      NEW.team_id = new_team_id;

      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER enforce_one_crew_per_team
    BEFORE INSERT OR UPDATE ON crew_members
    FOR EACH ROW
    EXECUTE FUNCTION check_one_crew_per_team();
  `);

  // Step 9: Create team applications table
  await knex.schema.createTable('team_applications', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('team_id').notNullable().references('id').inTable('teams').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.text('message');
    table.jsonb('answers'); // Team-specific questions
    table.specificType('status', 'approval_status').defaultTo('pending');

    table.uuid('reviewed_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('reviewed_at');
    table.text('review_notes');

    table.timestamps(true, true);

    table.index('team_id');
    table.index('user_id');
    table.index('status');
  });

  // Step 10: Create vendor entities table (for vendor businesses)
  await knex.schema.createTable('vendor_entities', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('team_id').notNullable().references('id').inTable('teams').onDelete('CASCADE');

    // Business information
    table.string('business_name', 255).notNullable();
    table.string('dba_name', 255); // Doing Business As
    table.string('business_type', 100); // 'food', 'crafts', 'services', etc.
    table.text('description');

    // Contact
    table.string('primary_contact_name', 200);
    table.string('primary_contact_email', 255);
    table.string('primary_contact_phone', 20);

    // Booth/location info
    table.string('booth_number', 50);
    table.jsonb('booth_location'); // GeoJSON point or area
    table.jsonb('operating_hours');

    // Compliance
    table.string('license_number', 100);
    table.date('license_expiry');
    table.boolean('insurance_verified').defaultTo(false);
    table.boolean('health_permit_verified').defaultTo(false);

    // Status
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_approved').defaultTo(false);
    table.integer('years_participating').defaultTo(1);

    table.timestamps(true, true);

    table.index('team_id');
    table.index('business_name');
    table.index('is_active');
  });

  // Step 11: Create indexes for performance
  await knex.raw(`
    CREATE INDEX idx_crews_team_lookup ON crews(team_id, is_active);
    CREATE INDEX idx_team_members_user_teams ON team_members(user_id, status);
    CREATE INDEX idx_crew_members_user_crews ON crew_members(user_id, team_id, status);
  `);
};

exports.down = async function(knex) {
  // Remove trigger
  await knex.raw('DROP TRIGGER IF EXISTS enforce_one_crew_per_team ON crew_members');
  await knex.raw('DROP FUNCTION IF EXISTS check_one_crew_per_team()');

  // Drop indexes
  await knex.raw('DROP INDEX IF EXISTS idx_crews_team_lookup');
  await knex.raw('DROP INDEX IF EXISTS idx_team_members_user_teams');
  await knex.raw('DROP INDEX IF EXISTS idx_crew_members_user_crews');

  // Drop tables in reverse order
  await knex.schema.dropTableIfExists('vendor_entities');
  await knex.schema.dropTableIfExists('team_applications');

  // Remove team_id from crew_members
  await knex.schema.alterTable('crew_members', table => {
    table.dropColumn('team_id');
  });

  // Remove team_id and shift info from crews
  await knex.schema.alterTable('crews', table => {
    table.dropColumn('team_id');
    table.dropColumn('shift_info');
    table.dropColumn('crew_type');
  });

  await knex.schema.dropTableIfExists('team_members');
  await knex.schema.dropTableIfExists('teams');

  // Drop team_type enum
  await knex.raw('DROP TYPE IF EXISTS team_type');

  // Remove suspension fields from users
  await knex.schema.alterTable('users', table => {
    table.dropColumn('is_suspended');
    table.dropColumn('suspended_at');
    table.dropColumn('suspended_by');
    table.dropColumn('suspension_reason');
  });

  // Revert user_role enum
  await knex.raw(`
    CREATE TYPE user_role_old AS ENUM ('guest', 'visitor', 'staff', 'lead', 'admin', 'developer');
  `);

  // Remove the default temporarily
  await knex.raw(`ALTER TABLE users ALTER COLUMN role DROP DEFAULT;`);

  // Convert back to old enum, mapping new admin types to 'admin'
  await knex.raw(`
    ALTER TABLE users
      ALTER COLUMN role TYPE user_role_old
      USING CASE
        WHEN role::text IN ('staff_admin', 'vendor_admin', 'entertainment_admin') THEN 'admin'::user_role_old
        ELSE role::text::user_role_old
      END;
  `);

  // Re-add the default
  await knex.raw(`ALTER TABLE users ALTER COLUMN role SET DEFAULT 'guest'::user_role_old;`);

  // Handle announcements table
  await knex.raw(`
    ALTER TABLE announcements
    ALTER COLUMN target_roles TYPE user_role_old[]
    USING target_roles::text[]::user_role_old[];
  `);

  // Drop new enum and rename old one back
  await knex.raw('DROP TYPE user_role CASCADE;');
  await knex.raw('ALTER TYPE user_role_old RENAME TO user_role;');
};