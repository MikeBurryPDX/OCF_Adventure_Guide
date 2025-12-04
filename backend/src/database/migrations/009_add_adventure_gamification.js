/**
 * Migration: Add Adventure & Gamification Features
 * Implements quest system, achievements, and discovery tracking from ERD-006
 */

exports.up = async function(knex) {
  // First, add adventure-related columns to users table
  await knex.schema.alterTable('users', table => {
    table.string('fair_name', 200);
    table.integer('adventure_level').defaultTo(1);
    table.integer('total_points').defaultTo(0);
    table.integer('seasonal_points').defaultTo(0);
    table.jsonb('adventure_stats');
  });

  // Create quest type enum
  await knex.raw(`
    CREATE TYPE quest_type AS ENUM (
      'main',
      'side',
      'daily',
      'seasonal',
      'hidden'
    );
  `);

  // Create objective type enum
  await knex.raw(`
    CREATE TYPE objective_type AS ENUM (
      'visit_location',
      'find_item',
      'complete_challenge',
      'social_interaction'
    );
  `);

  // Create achievement category enum
  await knex.raw(`
    CREATE TYPE achievement_category AS ENUM (
      'exploration',
      'social',
      'vendor',
      'attendance',
      'special'
    );
  `);

  // Create achievement rarity enum
  await knex.raw(`
    CREATE TYPE achievement_rarity AS ENUM (
      'common',
      'uncommon',
      'rare',
      'legendary'
    );
  `);

  // Create discovery type enum
  await knex.raw(`
    CREATE TYPE discovery_type AS ENUM (
      'location',
      'vendor',
      'hidden_spot',
      'easter_egg'
    );
  `);

  // Create Quests table
  await knex.schema.createTable('quests', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.text('description').notNullable();
    table.specificType('type', 'quest_type').notNullable();

    // Requirements
    table.integer('required_level').defaultTo(1);
    table.specificType('prerequisite_quest_ids', 'uuid[]');

    // Rewards
    table.integer('points_reward').defaultTo(0);
    table.specificType('achievement_ids', 'uuid[]');
    table.specificType('unlocks_quest_ids', 'uuid[]');

    // Scheduling
    table.timestamp('available_from');
    table.timestamp('available_until');
    table.boolean('daily_reset').defaultTo(false);
    table.integer('max_completions').defaultTo(-1); // -1 for unlimited

    // Progress Tracking
    table.integer('completion_count').defaultTo(0);
    table.specificType('active_user_ids', 'uuid[]');

    // Metadata
    table.string('icon_url', 500);
    table.jsonb('metadata'); // Additional quest-specific data
    table.boolean('is_active').defaultTo(true);

    table.timestamps(true, true);

    table.index('type');
    table.index('is_active');
    table.index('available_from');
    table.index('available_until');
  });

  // Create Quest Objectives table
  await knex.schema.createTable('quest_objectives', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('quest_id').notNullable().references('id').inTable('quests').onDelete('CASCADE');

    table.string('description', 500).notNullable();
    table.specificType('type', 'objective_type').notNullable();
    table.string('target_id', 100); // ID of location, booth, user, etc.
    table.integer('progress_required').defaultTo(1);
    table.integer('sequence_order').defaultTo(0);

    // Location-based objectives
    table.float('location_lat');
    table.float('location_lng');
    table.float('radius_meters'); // For proximity-based objectives

    table.jsonb('criteria'); // Additional type-specific criteria

    table.timestamps(true, true);

    table.index('quest_id');
    table.index('type');
  });

  // Create Achievements table
  await knex.schema.createTable('achievements', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.text('description').notNullable();
    table.string('icon_url', 500);

    // Categories
    table.specificType('category', 'achievement_category').notNullable();
    table.specificType('rarity', 'achievement_rarity').notNullable();

    // Requirements
    table.jsonb('criteria').notNullable(); // Achievement criteria
    table.integer('points_value').defaultTo(0);
    table.boolean('hidden').defaultTo(false); // Not shown until earned

    // Stats
    table.integer('total_earned_by').defaultTo(0);
    table.uuid('first_earned_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('first_earned_at');

    // Metadata
    table.boolean('is_active').defaultTo(true);
    table.jsonb('metadata');

    table.timestamps(true, true);

    table.index('category');
    table.index('rarity');
    table.index('is_active');
  });

  // Create User Quest Progress table
  await knex.schema.createTable('user_quest_progress', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('quest_id').notNullable().references('id').inTable('quests').onDelete('CASCADE');

    table.enum('status', ['active', 'completed', 'abandoned']).defaultTo('active');
    table.timestamp('started_at').defaultTo(knex.fn.now());
    table.timestamp('completed_at');
    table.timestamp('abandoned_at');

    // Progress tracking
    table.jsonb('objective_progress'); // {objective_id: {current: 0, required: 1, completed: false}}
    table.integer('completion_count').defaultTo(0); // For repeatable quests

    table.timestamps(true, true);

    table.unique(['user_id', 'quest_id']);
    table.index('user_id');
    table.index('quest_id');
    table.index('status');
  });

  // Create User Achievements table
  await knex.schema.createTable('user_achievements', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('achievement_id').notNullable().references('id').inTable('achievements').onDelete('CASCADE');

    table.timestamp('earned_at').defaultTo(knex.fn.now());
    table.integer('points_earned').defaultTo(0);
    table.boolean('is_featured').defaultTo(false); // User can feature on profile
    table.jsonb('metadata'); // Additional achievement-specific data

    table.timestamps(true, true);

    table.unique(['user_id', 'achievement_id']);
    table.index('user_id');
    table.index('achievement_id');
    table.index('earned_at');
  });

  // Create Discoveries table
  await knex.schema.createTable('discoveries', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // What was discovered
    table.specificType('discovery_type', 'discovery_type').notNullable();
    table.string('target_id', 100); // FK to relevant entity
    table.float('location_lat');
    table.float('location_lng');

    // When & How
    table.timestamp('discovered_at').defaultTo(knex.fn.now());
    table.integer('points_earned').defaultTo(0);
    table.specificType('achievement_ids', 'uuid[]'); // Achievements triggered

    // Sharing
    table.boolean('shared_with_friends').defaultTo(false);
    table.text('notes');
    table.specificType('photo_urls', 'text[]');

    table.timestamps(true, true);

    table.index('user_id');
    table.index('discovery_type');
    table.index('discovered_at');
    table.index(['user_id', 'target_id', 'discovery_type'], 'idx_user_discovery_unique');
  });

  // Create Adventure Points (locations to discover)
  await knex.schema.createTable('adventure_points', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.text('description');

    table.float('location_lat').notNullable();
    table.float('location_lng').notNullable();
    table.float('discovery_radius').defaultTo(10); // meters

    table.enum('type', ['quest', 'hidden_gem', 'achievement', 'first_visit']).notNullable();
    table.integer('points_value').defaultTo(10);

    // Requirements
    table.specificType('prerequisite_ids', 'uuid[]');
    table.integer('required_level').defaultTo(1);

    // Availability
    table.jsonb('time_available'); // Schedule when active
    table.integer('max_claims').defaultTo(-1); // -1 for unlimited
    table.integer('claimed_count').defaultTo(0);

    // Metadata
    table.string('icon_url', 500);
    table.jsonb('metadata');
    table.boolean('is_active').defaultTo(true);

    table.timestamps(true, true);

    table.index('type');
    table.index('is_active');
    table.index(['location_lat', 'location_lng']);
  });

  // Add additional adventure fields and indexes to users table
  await knex.schema.alterTable('users', table => {
    table.timestamp('last_quest_completed_at');

    table.index('adventure_level');
    table.index('total_points');
  });

  // Create leaderboard view
  await knex.raw(`
    CREATE OR REPLACE VIEW adventure_leaderboard AS
    SELECT
      u.id,
      u.fair_name,
      u.adventure_level,
      u.total_points,
      u.seasonal_points,
      COUNT(DISTINCT ua.achievement_id) as achievement_count,
      COUNT(DISTINCT uqp.quest_id) FILTER (WHERE uqp.status = 'completed') as quests_completed,
      COUNT(DISTINCT d.id) as discoveries_made
    FROM users u
    LEFT JOIN user_achievements ua ON u.id = ua.user_id
    LEFT JOIN user_quest_progress uqp ON u.id = uqp.user_id
    LEFT JOIN discoveries d ON u.id = d.user_id
    GROUP BY u.id, u.fair_name, u.adventure_level, u.total_points, u.seasonal_points
    ORDER BY u.total_points DESC;
  `);

  // Create indexes for performance
  await knex.raw(`
    CREATE INDEX idx_quest_active_schedule ON quests(is_active, available_from, available_until);
    CREATE INDEX idx_achievement_stats ON achievements(total_earned_by, category, rarity);
    CREATE INDEX idx_user_adventure_progress ON users(adventure_level, total_points);
  `);
};

exports.down = async function(knex) {
  // Drop view
  await knex.raw('DROP VIEW IF EXISTS adventure_leaderboard');

  // Drop indexes
  await knex.raw('DROP INDEX IF EXISTS idx_quest_active_schedule');
  await knex.raw('DROP INDEX IF EXISTS idx_achievement_stats');
  await knex.raw('DROP INDEX IF EXISTS idx_user_adventure_progress');

  // Remove adventure fields from users table
  await knex.schema.alterTable('users', table => {
    table.dropColumn('fair_name');
    table.dropColumn('adventure_level');
    table.dropColumn('total_points');
    table.dropColumn('seasonal_points');
    table.dropColumn('adventure_stats');
    table.dropColumn('last_quest_completed_at');
  });

  // Drop tables in reverse order
  await knex.schema.dropTableIfExists('adventure_points');
  await knex.schema.dropTableIfExists('discoveries');
  await knex.schema.dropTableIfExists('user_achievements');
  await knex.schema.dropTableIfExists('user_quest_progress');
  await knex.schema.dropTableIfExists('quest_objectives');
  await knex.schema.dropTableIfExists('achievements');
  await knex.schema.dropTableIfExists('quests');

  // Drop enums
  await knex.raw('DROP TYPE IF EXISTS discovery_type');
  await knex.raw('DROP TYPE IF EXISTS achievement_rarity');
  await knex.raw('DROP TYPE IF EXISTS achievement_category');
  await knex.raw('DROP TYPE IF EXISTS objective_type');
  await knex.raw('DROP TYPE IF EXISTS quest_type');
};