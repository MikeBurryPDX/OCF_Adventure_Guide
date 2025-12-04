/**
 * Migration: Setup database extensions
 * This migration sets up optional extensions without failing if they're not available
 */

exports.up = async function(knex) {
  // Each extension is tried separately so failures don't abort the transaction

  // Try to enable PostGIS extension (optional - will use regular coordinates if not available)
  await knex.raw(`
    DO $$
    BEGIN
      CREATE EXTENSION IF NOT EXISTS postgis;
    EXCEPTION
      WHEN OTHERS THEN
        RAISE NOTICE 'PostGIS not available - will use regular coordinate columns';
    END $$;
  `);

  // Enable UUID extension
  await knex.raw(`
    DO $$
    BEGIN
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
    EXCEPTION
      WHEN OTHERS THEN
        RAISE NOTICE 'UUID extension not available - will use default UUID generation';
    END $$;
  `);

  console.log('✅ Extensions setup complete');
};

exports.down = async function(knex) {
  // Extensions are typically not dropped as they might be used by other databases
  console.log('ℹ️  Extensions are not dropped on rollback');
};