exports.up = async function(knex) {
  // Create custom types
  await knex.raw(`
    DO $$ BEGIN
      CREATE TYPE user_role AS ENUM ('guest', 'visitor', 'staff', 'lead', 'admin', 'developer');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);

  await knex.raw(`
    DO $$ BEGIN
      CREATE TYPE staff_type AS ENUM ('general', 'security', 'medical', 'vendor', 'parking', 'volunteer');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);

  await knex.raw(`
    DO $$ BEGIN
      CREATE TYPE privacy_level AS ENUM ('public', 'crew_only', 'staff_only', 'private');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);

  await knex.raw(`
    DO $$ BEGIN
      CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);
};

exports.down = async function(knex) {
  // Drop custom types
  await knex.raw('DROP TYPE IF EXISTS approval_status CASCADE');
  await knex.raw('DROP TYPE IF EXISTS privacy_level CASCADE');
  await knex.raw('DROP TYPE IF EXISTS staff_type CASCADE');
  await knex.raw('DROP TYPE IF EXISTS user_role CASCADE');
};