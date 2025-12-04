/**
 * Migration: Update Teams and Crews Schema
 *
 * This migration adds new fields to teams and crews tables to support:
 * - Team leadership structure (team_lead_id, team_lead_delegates)
 * - Team shifts and scheduling
 * - Team size constraints
 * - Crew leadership structure
 * - Crew shift assignments
 * - Crew-team relationship (required)
 *
 * Also removes the "Lead" role from user_role enum as leadership is now
 * an attribute of team/crew membership rather than a user role.
 */

exports.up = async function(knex) {
  // Step 1: Add new fields to teams table
  await knex.schema.alterTable('teams', table => {
    // Team code should be unique and required
    table.string('team_code', 10).unique();

    // Shifts configuration (JSON array of shift definitions)
    table.jsonb('shifts');

    // Pre/Post working parties flag
    table.boolean('pre_post').defaultTo(false);

    // Team leadership
    table.uuid('team_lead_id').references('id').inTable('users').onDelete('SET NULL');
    table.specificType('team_lead_delegates', 'uuid[]'); // Array of user IDs

    // Maximum team size (null for unlimited)
    table.integer('max_team_size');

    // Add indexes
    table.index('team_code');
    table.index('team_lead_id');
  });

  // Step 2: Update crews table - make team_id required and add new fields
  await knex.schema.alterTable('crews', table => {
    // Crew leadership
    table.uuid('crew_lead_id').references('id').inTable('users').onDelete('SET NULL');
    table.specificType('crew_lead_delegates', 'uuid[]'); // Array of user IDs

    // Shift assignment (reference to team's shift configuration)
    table.string('shift_name', 100); // e.g., 'morning', 'afternoon', 'evening'
    table.jsonb('shift_details'); // Full shift details from team's shifts

    // Crew requirements
    table.specificType('requirements_list', 'text[]'); // Array of requirement strings

    // Recruitment status
    table.boolean('currently_recruiting').defaultTo(false);

    // Add indexes
    table.index('crew_lead_id');
    table.index('currently_recruiting');
  });

  // Step 3: Update crew name uniqueness constraint
  // First, drop the existing unique constraint on crew name
  await knex.schema.raw('ALTER TABLE crews DROP CONSTRAINT IF EXISTS crews_name_unique');

  // Add new unique constraint for name within team
  await knex.schema.raw(`
    CREATE UNIQUE INDEX crews_name_team_unique
    ON crews(name, team_id)
    WHERE team_id IS NOT NULL
  `);

  // Step 4: Add trigger to auto-generate crew_code based on team_code
  await knex.raw(`
    CREATE OR REPLACE FUNCTION generate_crew_code()
    RETURNS TRIGGER AS $$
    DECLARE
      team_code_val VARCHAR(10);
    BEGIN
      -- Get the team code
      SELECT team_code INTO team_code_val
      FROM teams
      WHERE id = NEW.team_id;

      -- If crew code is not provided and we have both team_id and code
      IF NEW.code IS NULL AND team_code_val IS NOT NULL AND NEW.code IS NOT NULL THEN
        NEW.code = team_code_val || '_' || NEW.code;
      END IF;

      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER set_crew_code
    BEFORE INSERT OR UPDATE ON crews
    FOR EACH ROW
    EXECUTE FUNCTION generate_crew_code();
  `);

  // Step 5: Populate team_code for existing teams if not already set
  // This uses the existing 'code' field as team_code
  await knex.raw(`
    UPDATE teams
    SET team_code = COALESCE(code, UPPER(SUBSTRING(name, 1, 3)))
    WHERE team_code IS NULL
  `);

  // Step 6: Remove 'lead' role from user_role enum
  // First, update any users with 'lead' role to 'staff' (they'll be leads via team_members/crew_members)
  await knex.raw(`
    UPDATE users
    SET role = 'staff'
    WHERE role = 'lead'
  `);

  // Create new enum without 'lead'
  await knex.raw(`
    CREATE TYPE user_role_new AS ENUM (
      'guest',
      'visitor',
      'staff',
      'admin',
      'developer',
      'staff_admin',
      'vendor_admin',
      'entertainment_admin'
    );
  `);

  // Drop default temporarily
  await knex.raw(`ALTER TABLE users ALTER COLUMN role DROP DEFAULT;`);

  // Update to new enum type
  await knex.raw(`
    ALTER TABLE users
      ALTER COLUMN role TYPE user_role_new
      USING role::text::user_role_new;
  `);

  // Re-add default
  await knex.raw(`ALTER TABLE users ALTER COLUMN role SET DEFAULT 'guest'::user_role_new;`);

  // Handle announcements table if it exists
  const hasAnnouncementsTable = await knex.schema.hasTable('announcements');
  if (hasAnnouncementsTable) {
    const hasTargetRolesColumn = await knex.schema.hasColumn('announcements', 'target_roles');
    if (hasTargetRolesColumn) {
      await knex.raw(`
        ALTER TABLE announcements
        ALTER COLUMN target_roles TYPE user_role_new[]
        USING target_roles::text[]::user_role_new[];
      `);
    }
  }

  // Drop old enum and rename new one
  await knex.raw('DROP TYPE user_role CASCADE;');
  await knex.raw('ALTER TYPE user_role_new RENAME TO user_role;');

  // Step 7: Remove category and shift_type fields from crews if they exist
  const hasCategory = await knex.schema.hasColumn('crews', 'category');
  const hasShiftType = await knex.schema.hasColumn('crews', 'shift_type');

  if (hasCategory || hasShiftType) {
    await knex.schema.alterTable('crews', table => {
      if (hasCategory) table.dropColumn('category');
      if (hasShiftType) table.dropColumn('shift_type');
    });
  }

  // Step 8: Create view for team/crew leadership
  await knex.raw(`
    CREATE OR REPLACE VIEW team_leadership AS
    SELECT
      t.id as team_id,
      t.name as team_name,
      t.team_code,
      t.team_lead_id,
      u.email as team_lead_email,
      u.display_name as team_lead_name,
      t.team_lead_delegates
    FROM teams t
    LEFT JOIN users u ON t.team_lead_id = u.id;

    CREATE OR REPLACE VIEW crew_leadership AS
    SELECT
      c.id as crew_id,
      c.name as crew_name,
      c.code as crew_code,
      c.team_id,
      c.crew_lead_id,
      u.email as crew_lead_email,
      u.display_name as crew_lead_name,
      c.crew_lead_delegates
    FROM crews c
    LEFT JOIN users u ON c.crew_lead_id = u.id;
  `);
};

exports.down = async function(knex) {
  // Drop views
  await knex.raw('DROP VIEW IF EXISTS team_leadership');
  await knex.raw('DROP VIEW IF EXISTS crew_leadership');

  // Restore 'lead' role to user_role enum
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

  await knex.raw(`ALTER TABLE users ALTER COLUMN role DROP DEFAULT;`);

  await knex.raw(`
    ALTER TABLE users
      ALTER COLUMN role TYPE user_role_new
      USING role::text::user_role_new;
  `);

  await knex.raw(`ALTER TABLE users ALTER COLUMN role SET DEFAULT 'guest'::user_role_new;`);

  const hasAnnouncementsTable = await knex.schema.hasTable('announcements');
  if (hasAnnouncementsTable) {
    const hasTargetRolesColumn = await knex.schema.hasColumn('announcements', 'target_roles');
    if (hasTargetRolesColumn) {
      await knex.raw(`
        ALTER TABLE announcements
        ALTER COLUMN target_roles TYPE user_role_new[]
        USING target_roles::text[]::user_role_new[];
      `);
    }
  }

  await knex.raw('DROP TYPE user_role CASCADE;');
  await knex.raw('ALTER TYPE user_role_new RENAME TO user_role;');

  // Drop trigger and function
  await knex.raw('DROP TRIGGER IF EXISTS set_crew_code ON crews');
  await knex.raw('DROP FUNCTION IF EXISTS generate_crew_code()');

  // Drop unique constraint
  await knex.raw('DROP INDEX IF EXISTS crews_name_team_unique');

  // Restore old unique constraint on crew name
  await knex.schema.raw('ALTER TABLE crews ADD CONSTRAINT crews_name_unique UNIQUE (name)');

  // Remove new fields from crews table
  await knex.schema.alterTable('crews', table => {
    table.dropColumn('crew_lead_id');
    table.dropColumn('crew_lead_delegates');
    table.dropColumn('shift_name');
    table.dropColumn('shift_details');
    table.dropColumn('requirements_list');
    table.dropColumn('currently_recruiting');
  });

  // Remove new fields from teams table
  await knex.schema.alterTable('teams', table => {
    table.dropColumn('team_code');
    table.dropColumn('shifts');
    table.dropColumn('pre_post');
    table.dropColumn('team_lead_id');
    table.dropColumn('team_lead_delegates');
    table.dropColumn('max_team_size');
  });
};
