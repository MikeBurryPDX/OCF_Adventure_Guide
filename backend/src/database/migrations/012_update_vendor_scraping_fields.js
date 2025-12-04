/**
 * Migration: Update Vendor Model with Scraping Fields
 * Adds fields required for OCF website data scraping
 */

exports.up = async function(knex) {
  // Add vendor type enum
  await knex.raw(`
    CREATE TYPE vendor_type AS ENUM ('food', 'artisan');
  `);

  // Add scrape status enum
  await knex.raw(`
    CREATE TYPE scrape_status AS ENUM ('complete', 'partial', 'no_data');
  `);

  // Add data source enum
  await knex.raw(`
    CREATE TYPE data_source AS ENUM ('ocf_website', 'manual_entry', 'vendor_provided');
  `);

  // Update vendor_booths table with new fields
  await knex.schema.alterTable('vendor_booths', table => {
    // Core scraping fields
    table.specificType('vendor_type', 'vendor_type');
    table.string('artisan_category', 100); // For non-food vendors

    // Contact information (scraped when available)
    table.jsonb('contact_info'); // {phone, email, social_media}

    // Data source metadata
    table.specificType('data_source', 'data_source').defaultTo('manual_entry');
    table.timestamp('last_scraped');
    table.specificType('scrape_status', 'scrape_status');
    table.string('source_url', 500); // Original OCF website URL

    // Ownership
    table.boolean('claimed_by_owner').defaultTo(false);

    // Additional scraped data
    table.text('description_long'); // Extended description from website
    table.specificType('additional_photos', 'text[]'); // Array of photo URLs
    table.jsonb('metadata'); // Any additional scraped metadata
  });

  // Add indexes for better query performance
  await knex.raw('CREATE INDEX idx_vendor_type ON vendor_booths(vendor_type)');
  await knex.raw('CREATE INDEX idx_artisan_category ON vendor_booths(artisan_category)');
  await knex.raw('CREATE INDEX idx_data_source ON vendor_booths(data_source)');
  await knex.raw('CREATE INDEX idx_claimed_by_owner ON vendor_booths(claimed_by_owner)');
};

exports.down = async function(knex) {
  // Drop indexes
  await knex.raw('DROP INDEX IF EXISTS idx_vendor_type');
  await knex.raw('DROP INDEX IF EXISTS idx_artisan_category');
  await knex.raw('DROP INDEX IF EXISTS idx_data_source');
  await knex.raw('DROP INDEX IF EXISTS idx_claimed_by_owner');

  // Remove columns from vendor_booths table
  await knex.schema.alterTable('vendor_booths', table => {
    table.dropColumn('vendor_type');
    table.dropColumn('artisan_category');
    table.dropColumn('contact_info');
    table.dropColumn('data_source');
    table.dropColumn('last_scraped');
    table.dropColumn('scrape_status');
    table.dropColumn('source_url');
    table.dropColumn('claimed_by_owner');
    table.dropColumn('description_long');
    table.dropColumn('additional_photos');
    table.dropColumn('metadata');
  });

  // Drop enums
  await knex.raw('DROP TYPE IF EXISTS data_source');
  await knex.raw('DROP TYPE IF EXISTS scrape_status');
  await knex.raw('DROP TYPE IF EXISTS vendor_type');
};