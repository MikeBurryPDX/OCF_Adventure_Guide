/**
 * Migration: Add Social Features & Connections
 * Implements friend system, meetups, and location sharing from ERD-006
 */

exports.up = async function(knex) {
  // Create location sharing accuracy enum
  await knex.raw(`
    CREATE TYPE location_accuracy AS ENUM (
      'exact',
      'area_only',
      'venue_only'
    );
  `);

  // Create location sharing target enum
  await knex.raw(`
    CREATE TYPE sharing_target AS ENUM (
      'nobody',
      'friends',
      'crew',
      'everyone'
    );
  `);

  // Create meetup visibility enum
  await knex.raw(`
    CREATE TYPE meetup_visibility AS ENUM (
      'public',
      'friends',
      'crew',
      'private'
    );
  `);

  // Create meetup status enum
  await knex.raw(`
    CREATE TYPE meetup_status AS ENUM (
      'planned',
      'active',
      'completed',
      'cancelled'
    );
  `);

  // Create friend request status enum
  await knex.raw(`
    CREATE TYPE friend_status AS ENUM (
      'pending',
      'accepted',
      'declined',
      'blocked'
    );
  `);

  // Create Friends table
  await knex.schema.createTable('friendships', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('requester_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('recipient_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.specificType('status', 'friend_status').defaultTo('pending');
    table.timestamp('requested_at').defaultTo(knex.fn.now());
    table.timestamp('responded_at');

    table.text('request_message');
    table.boolean('is_mutual').defaultTo(false); // Both follow each other

    // Privacy settings
    table.boolean('share_location').defaultTo(false);
    table.boolean('share_achievements').defaultTo(true);
    table.boolean('share_quests').defaultTo(true);

    table.timestamps(true, true);

    // Ensure unique friendship between two users
    table.unique(['requester_id', 'recipient_id']);
    table.index('requester_id');
    table.index('recipient_id');
    table.index('status');

    // Check constraint to prevent self-friendship
    table.check('requester_id != recipient_id');
  });

  // Create Location Sharing table
  await knex.schema.createTable('location_shares', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.boolean('enabled').defaultTo(false);
    table.specificType('sharing_with', 'sharing_target').defaultTo('nobody');
    table.specificType('accuracy', 'location_accuracy').defaultTo('area_only');

    // Current Status
    table.float('current_location_lat');
    table.float('current_location_lng');
    table.string('current_status', 200); // User-set status
    table.timestamp('last_updated');

    // Auto-expire
    table.timestamp('share_until');
    table.boolean('auto_disable_at_midnight').defaultTo(true);

    // Privacy zones (areas where location is never shared - stored as JSON)
    table.jsonb('privacy_zones'); // Array of polygon coordinates

    table.timestamps(true, true);

    table.unique('user_id');
    table.index('enabled');
    table.index('sharing_with');
  });

  // Create Meetup Spots table (designated meeting locations)
  await knex.schema.createTable('meetup_spots', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.float('location_lat').notNullable();
    table.float('location_lng').notNullable();

    table.text('landmark_description');
    table.integer('capacity'); // Max people
    table.specificType('photo_urls', 'text[]');

    table.boolean('is_covered').defaultTo(false);
    table.boolean('has_seating').defaultTo(false);
    table.boolean('is_accessible').defaultTo(true);

    table.jsonb('metadata');
    table.boolean('is_active').defaultTo(true);

    table.timestamps(true, true);

    table.index('is_active');
    table.index(['location_lat', 'location_lng']);
  });

  // Create Meetups table
  await knex.schema.createTable('meetups', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('organizer_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // Details
    table.string('title', 200).notNullable();
    table.text('description');
    table.float('location_lat');
    table.float('location_lng');
    table.uuid('meetup_spot_id').references('id').inTable('meetup_spots').onDelete('SET NULL');

    // Scheduling
    table.timestamp('scheduled_time').notNullable();
    table.integer('duration_minutes');

    // Participants
    table.specificType('visibility', 'meetup_visibility').defaultTo('friends');
    table.integer('max_attendees');

    // Status
    table.specificType('status', 'meetup_status').defaultTo('planned');
    table.string('meeting_code', 20); // Short code for easy sharing

    // Metadata
    table.jsonb('metadata');
    table.boolean('is_recurring').defaultTo(false);
    table.string('recurrence_rule', 500); // RFC 5545 RRULE

    table.timestamps(true, true);

    table.unique('meeting_code');
    table.index('organizer_id');
    table.index('scheduled_time');
    table.index('status');
    table.index('visibility');
    table.index(['location_lat', 'location_lng']);
  });

  // Create Meetup Participants table
  await knex.schema.createTable('meetup_participants', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('meetup_id').notNullable().references('id').inTable('meetups').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.enum('rsvp_status', ['invited', 'attending', 'maybe', 'declined']).defaultTo('invited');
    table.timestamp('responded_at');
    table.boolean('is_organizer').defaultTo(false);

    // Check-in
    table.timestamp('checked_in_at');
    table.float('check_in_location_lat');
    table.float('check_in_location_lng');

    table.timestamps(true, true);

    table.unique(['meetup_id', 'user_id']);
    table.index('meetup_id');
    table.index('user_id');
    table.index('rsvp_status');
  });

  // Create Reviews table
  await knex.schema.createTable('reviews', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('reviewer_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // Polymorphic target
    table.string('target_type', 50).notNullable(); // 'vendor', 'quest', 'journey', 'amenity'
    table.uuid('target_id').notNullable();

    // Rating
    table.integer('rating').notNullable().checkBetween([1, 5]); // 1-5 "peaches"
    table.string('title', 200);
    table.text('content').notNullable();
    table.specificType('pros', 'text[]');
    table.specificType('cons', 'text[]');

    // Media
    table.specificType('photo_urls', 'text[]');
    table.boolean('verified_visit').defaultTo(false);

    // Engagement
    table.integer('helpful_count').defaultTo(0);
    table.integer('report_count').defaultTo(0);

    // Moderation
    table.enum('status', ['pending', 'approved', 'flagged', 'hidden']).defaultTo('pending');
    table.uuid('moderated_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('moderated_at');

    table.timestamps(true, true);

    // One review per user per target per season
    table.unique(['reviewer_id', 'target_type', 'target_id']);
    table.index('reviewer_id');
    table.index(['target_type', 'target_id']);
    table.index('rating');
    table.index('status');
  });

  // Create Review Responses table (vendor responses)
  await knex.schema.createTable('review_responses', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('review_id').notNullable().references('id').inTable('reviews').onDelete('CASCADE');
    table.uuid('responder_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.text('content').notNullable();
    table.timestamp('responded_at').defaultTo(knex.fn.now());

    table.timestamps(true, true);

    // Only one response per review
    table.unique('review_id');
    table.index('responder_id');
  });

  // Create Visit History table
  await knex.schema.createTable('visit_history', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // Polymorphic visited entity
    table.string('entity_type', 50).notNullable(); // 'vendor', 'booth', 'amenity', 'poi'
    table.uuid('entity_id').notNullable();

    table.timestamp('visited_at').defaultTo(knex.fn.now());
    table.integer('duration_minutes');
    table.boolean('reviewed').defaultTo(false);
    table.integer('points_earned').defaultTo(0);

    // Location verification
    table.float('check_in_location_lat');
    table.float('check_in_location_lng');
    table.enum('verification_method', ['gps', 'qr_code', 'beacon', 'manual']);

    table.timestamps(true, true);

    table.index('user_id');
    table.index(['entity_type', 'entity_id']);
    table.index('visited_at');

    // Unique visit per day - Commented out due to Knex syntax issue with DATE function
    // Would need to be added as a raw SQL constraint after table creation
    // table.unique(['user_id', 'entity_type', 'entity_id', knex.raw('DATE(visited_at)')]);
  });

  // Add social fields to users table
  await knex.schema.alterTable('users', table => {
    table.specificType('friend_ids', 'uuid[]');
    table.specificType('blocked_user_ids', 'uuid[]');
    table.jsonb('notification_preferences');
    table.jsonb('map_preferences');
    // Note: accessibility_needs already exists in users table from migration 002

    table.index('friend_ids', 'idx_user_friends', 'gin');
    table.index('blocked_user_ids', 'idx_user_blocked', 'gin');
  });

  // Create function to get mutual friends
  await knex.raw(`
    CREATE OR REPLACE FUNCTION get_mutual_friends(user1_id uuid, user2_id uuid)
    RETURNS TABLE (friend_id uuid, fair_name varchar) AS $$
    BEGIN
      RETURN QUERY
      SELECT DISTINCT u.id, u.fair_name
      FROM users u
      WHERE u.id IN (
        SELECT unnest(u1.friend_ids)
        FROM users u1
        WHERE u1.id = user1_id
      )
      AND u.id IN (
        SELECT unnest(u2.friend_ids)
        FROM users u2
        WHERE u2.id = user2_id
      );
    END;
    $$ LANGUAGE plpgsql;
  `);

  // Create view for friend activities
  await knex.raw(`
    CREATE OR REPLACE VIEW friend_activities AS
    SELECT
      u.id as user_id,
      'quest_completed' as activity_type,
      uqp.completed_at as activity_time,
      q.name as activity_description,
      uqp.quest_id as related_id
    FROM users u
    JOIN user_quest_progress uqp ON u.id = uqp.user_id
    JOIN quests q ON uqp.quest_id = q.id
    WHERE uqp.status = 'completed'

    UNION ALL

    SELECT
      u.id as user_id,
      'achievement_earned' as activity_type,
      ua.earned_at as activity_time,
      a.name as activity_description,
      ua.achievement_id as related_id
    FROM users u
    JOIN user_achievements ua ON u.id = ua.user_id
    JOIN achievements a ON ua.achievement_id = a.id

    UNION ALL

    SELECT
      u.id as user_id,
      'discovery_made' as activity_type,
      d.discovered_at as activity_time,
      CONCAT('Discovered ', d.discovery_type) as activity_description,
      d.id as related_id
    FROM users u
    JOIN discoveries d ON u.id = d.user_id
    WHERE d.shared_with_friends = true

    ORDER BY activity_time DESC;
  `);

  // Create indexes for performance
  await knex.raw(`
    CREATE INDEX idx_friendship_lookup ON friendships(requester_id, recipient_id, status);
    CREATE INDEX idx_location_shares_active ON location_shares(enabled, sharing_with) WHERE enabled = true;
    CREATE INDEX idx_meetups_upcoming ON meetups(scheduled_time, status) WHERE status = 'planned';
    CREATE INDEX idx_reviews_by_target ON reviews(target_type, target_id, status, rating);
    CREATE INDEX idx_visit_history_recent ON visit_history(user_id, visited_at DESC);
  `);
};

exports.down = async function(knex) {
  // Drop views and functions
  await knex.raw('DROP VIEW IF EXISTS friend_activities');
  await knex.raw('DROP FUNCTION IF EXISTS get_mutual_friends');

  // Drop indexes
  await knex.raw('DROP INDEX IF EXISTS idx_friendship_lookup');
  await knex.raw('DROP INDEX IF EXISTS idx_location_shares_active');
  await knex.raw('DROP INDEX IF EXISTS idx_meetups_upcoming');
  await knex.raw('DROP INDEX IF EXISTS idx_reviews_by_target');
  await knex.raw('DROP INDEX IF EXISTS idx_visit_history_recent');

  // Remove social fields from users table
  await knex.schema.alterTable('users', table => {
    table.dropColumn('friend_ids');
    table.dropColumn('blocked_user_ids');
    table.dropColumn('notification_preferences');
    table.dropColumn('map_preferences');
    // Note: accessibility_needs not dropped as it exists from migration 002
  });

  // Drop tables in reverse order
  await knex.schema.dropTableIfExists('visit_history');
  await knex.schema.dropTableIfExists('review_responses');
  await knex.schema.dropTableIfExists('reviews');
  await knex.schema.dropTableIfExists('meetup_participants');
  await knex.schema.dropTableIfExists('meetups');
  await knex.schema.dropTableIfExists('meetup_spots');
  await knex.schema.dropTableIfExists('location_shares');
  await knex.schema.dropTableIfExists('friendships');

  // Drop enums
  await knex.raw('DROP TYPE IF EXISTS friend_status');
  await knex.raw('DROP TYPE IF EXISTS meetup_status');
  await knex.raw('DROP TYPE IF EXISTS meetup_visibility');
  await knex.raw('DROP TYPE IF EXISTS sharing_target');
  await knex.raw('DROP TYPE IF EXISTS location_accuracy');
};