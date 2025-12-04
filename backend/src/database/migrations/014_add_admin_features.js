exports.up = async function(knex) {
  // Step 1: Create team_categories table
  await knex.schema.createTable('team_categories', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable().unique();
    table.text('description');
    table.string('icon', 50); // Icon name/identifier
    table.string('color', 20); // Color code for UI
    table.integer('display_order').defaultTo(0);
    table.boolean('is_active').defaultTo(true);
    table.timestamps(true, true);

    table.index('name');
    table.index('is_active');
    table.index('display_order');
  });

  // Step 2: Create system_settings table
  await knex.schema.createTable('system_settings', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('key', 100).notNullable().unique();
    table.text('value');
    table.string('type', 50).notNullable(); // 'string', 'number', 'boolean', 'json'
    table.text('description');
    table.string('category', 100); // 'general', 'email', 'security', 'features', etc.
    table.boolean('is_public').defaultTo(false); // Whether setting is visible to non-admins
    table.boolean('is_editable').defaultTo(true); // Whether setting can be modified
    table.jsonb('validation_rules'); // JSON schema or validation rules
    table.uuid('updated_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamps(true, true);

    table.index('key');
    table.index('category');
    table.index('is_public');
  });

  // Step 3: Create feature_flags table
  await knex.schema.createTable('feature_flags', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable().unique();
    table.string('key', 100).notNullable().unique(); // Programmatic key
    table.text('description');
    table.boolean('is_enabled').defaultTo(false);
    table.string('rollout_strategy', 50).defaultTo('all'); // 'all', 'percentage', 'whitelist', 'beta'
    table.jsonb('rollout_config'); // { percentage: 50, whitelistedUsers: [], betaTeams: [] }
    table.string('environment', 50); // 'all', 'development', 'staging', 'production'
    table.date('start_date');
    table.date('end_date');
    table.uuid('created_by').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('updated_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamps(true, true);

    table.index('key');
    table.index('is_enabled');
    table.index('environment');
  });

  // Step 4: Create security_logs table
  await knex.schema.createTable('security_logs', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL');
    table.string('event_type', 100).notNullable(); // 'login', 'logout', 'failed_login', 'password_change', etc.
    table.string('severity', 20).notNullable().defaultTo('info'); // 'info', 'warning', 'critical'
    table.string('ip_address', 45); // IPv4 or IPv6
    table.string('user_agent', 500);
    table.jsonb('metadata'); // Additional context about the event
    table.string('location', 200); // Geographic location if available
    table.string('device_type', 50); // 'mobile', 'desktop', 'tablet'
    table.boolean('is_successful').defaultTo(true);
    table.text('failure_reason');
    table.timestamp('created_at').defaultTo(knex.fn.now());

    table.index('user_id');
    table.index('event_type');
    table.index('severity');
    table.index('created_at');
    table.index(['user_id', 'event_type']);
  });

  // Step 5: Create security_incidents table
  await knex.schema.createTable('security_incidents', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('title', 255).notNullable();
    table.text('description').notNullable();
    table.string('severity', 20).notNullable(); // 'low', 'medium', 'high', 'critical'
    table.string('status', 50).notNullable().defaultTo('open'); // 'open', 'investigating', 'resolved', 'closed'
    table.uuid('affected_user_id').references('id').inTable('users').onDelete('SET NULL');
    table.string('incident_type', 100); // 'unauthorized_access', 'data_breach', 'suspicious_activity', etc.
    table.string('ip_address', 45);
    table.jsonb('affected_resources'); // Array of affected entities/resources
    table.jsonb('actions_taken'); // Array of remediation actions
    table.text('notes');
    table.uuid('reported_by').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('assigned_to').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('detected_at').defaultTo(knex.fn.now());
    table.timestamp('resolved_at');
    table.timestamps(true, true);

    table.index('status');
    table.index('severity');
    table.index('incident_type');
    table.index('detected_at');
    table.index('affected_user_id');
  });

  // Step 6: Create vendor_applications table
  await knex.schema.createTable('vendor_applications', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // Business information
    table.string('business_name', 255).notNullable();
    table.string('dba_name', 255); // Doing Business As
    table.string('business_type', 100); // 'food', 'crafts', 'services', 'entertainment', etc.
    table.text('business_description');
    table.string('website', 500);

    // Contact information
    table.string('primary_contact_name', 200).notNullable();
    table.string('primary_contact_email', 255).notNullable();
    table.string('primary_contact_phone', 20).notNullable();
    table.string('secondary_contact_name', 200);
    table.string('secondary_contact_email', 255);
    table.string('secondary_contact_phone', 20);

    // Business details
    table.text('products_services'); // What they plan to sell/offer
    table.string('booth_size_preference', 50); // 'small', 'medium', 'large'
    table.text('special_requirements'); // Power, water, shade, etc.
    table.integer('years_in_business');
    table.boolean('previous_fair_participation').defaultTo(false);
    table.text('previous_fair_details');

    // Compliance
    table.string('tax_id', 50);
    table.string('license_number', 100);
    table.date('license_expiry');
    table.boolean('has_insurance').defaultTo(false);
    table.string('insurance_provider', 200);
    table.string('insurance_policy_number', 100);
    table.date('insurance_expiry');

    // Documents (stored as URLs or file paths)
    table.jsonb('documents'); // { license: 'url', insurance: 'url', photos: ['url1', 'url2'] }

    // Application status
    table.specificType('status', 'approval_status').defaultTo('pending');
    table.uuid('reviewed_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('reviewed_at');
    table.text('review_notes');
    table.text('rejection_reason');

    // Metadata
    table.jsonb('additional_info'); // Flexible field for custom questions
    table.integer('application_year').notNullable();
    table.decimal('application_fee_paid', 10, 2);
    table.boolean('fee_paid').defaultTo(false);

    table.timestamps(true, true);

    table.index('user_id');
    table.index('status');
    table.index('application_year');
    table.index('business_type');
  });

  // Step 7: Create content_items table (for announcements, FAQs, static pages)
  await knex.schema.createTable('content_items', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('type', 50).notNullable(); // 'announcement', 'faq', 'page', 'alert'
    table.string('title', 255).notNullable();
    table.string('slug', 255).unique(); // URL-friendly identifier
    table.text('content').notNullable();
    table.text('excerpt'); // Short summary
    table.string('category', 100); // Content categorization
    table.jsonb('tags'); // Array of tags

    // Targeting
    table.specificType('target_roles', 'user_role[]'); // Which roles can see this
    table.specificType('target_staff_types', 'staff_type[]'); // Which staff types can see this
    table.jsonb('target_teams'); // Array of team IDs

    // Publishing
    table.boolean('is_published').defaultTo(false);
    table.boolean('is_featured').defaultTo(false);
    table.boolean('is_pinned').defaultTo(false);
    table.timestamp('published_at');
    table.timestamp('expires_at');
    table.integer('priority').defaultTo(0); // For ordering

    // Media
    table.string('featured_image', 500);
    table.jsonb('media_gallery'); // Array of image URLs

    // Engagement
    table.integer('view_count').defaultTo(0);
    table.boolean('allow_comments').defaultTo(false);

    // Authorship
    table.uuid('created_by').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('updated_by').references('id').inTable('users').onDelete('SET NULL');

    // Metadata
    table.jsonb('metadata'); // Additional flexible data
    table.string('template', 50); // Template to use for rendering

    table.timestamps(true, true);

    table.index('type');
    table.index('slug');
    table.index('is_published');
    table.index('published_at');
    table.index('category');
    table.index(['type', 'is_published']);
  });

  // Step 8: Create report_definitions table
  await knex.schema.createTable('report_definitions', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 255).notNullable();
    table.string('key', 100).notNullable().unique(); // Programmatic identifier
    table.text('description');
    table.string('category', 100); // 'users', 'teams', 'vendors', 'events', 'analytics'
    table.string('report_type', 50).notNullable(); // 'table', 'chart', 'summary', 'custom'

    // Query configuration
    table.text('query'); // SQL query or query identifier
    table.jsonb('query_params'); // Parameters for the query
    table.jsonb('columns'); // Column definitions
    table.jsonb('filters'); // Available filter options
    table.jsonb('aggregations'); // Aggregation rules

    // Visualization
    table.string('chart_type', 50); // 'bar', 'line', 'pie', 'table', etc.
    table.jsonb('chart_config'); // Chart.js or similar config

    // Access control
    table.specificType('allowed_roles', 'user_role[]');
    table.boolean('is_public').defaultTo(false);

    // Scheduling
    table.boolean('is_scheduled').defaultTo(false);
    table.string('schedule_cron', 100); // Cron expression for scheduled reports
    table.jsonb('schedule_recipients'); // Email addresses to send scheduled reports

    // Metadata
    table.boolean('is_active').defaultTo(true);
    table.integer('execution_timeout').defaultTo(30); // Seconds
    table.uuid('created_by').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('updated_by').references('id').inTable('users').onDelete('SET NULL');

    table.timestamps(true, true);

    table.index('key');
    table.index('category');
    table.index('is_active');
  });

  // Step 9: Create report_executions table (to track report runs)
  await knex.schema.createTable('report_executions', table => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('report_definition_id').notNullable().references('id').inTable('report_definitions').onDelete('CASCADE');
    table.uuid('executed_by').references('id').inTable('users').onDelete('SET NULL');
    table.jsonb('parameters'); // Parameters used for this execution
    table.string('status', 50).notNullable(); // 'running', 'completed', 'failed'
    table.integer('execution_time_ms'); // How long it took to run
    table.integer('row_count'); // Number of rows returned
    table.text('error_message'); // If failed
    table.string('output_format', 50); // 'json', 'csv', 'pdf', etc.
    table.string('output_url', 500); // Where the report output is stored
    table.timestamp('started_at').defaultTo(knex.fn.now());
    table.timestamp('completed_at');

    table.index('report_definition_id');
    table.index('executed_by');
    table.index('status');
    table.index('started_at');
  });

  // Step 10: Add category reference to teams table
  await knex.schema.alterTable('teams', table => {
    table.uuid('category_id').references('id').inTable('team_categories').onDelete('SET NULL');
    table.index('category_id');
  });

  // Step 11: Create indexes for performance
  await knex.raw(`
    CREATE INDEX idx_security_logs_user_event ON security_logs(user_id, event_type, created_at DESC);
    CREATE INDEX idx_content_items_published ON content_items(type, is_published, published_at DESC) WHERE is_published = true;
    CREATE INDEX idx_vendor_applications_status_year ON vendor_applications(status, application_year);
  `);
};

exports.down = async function(knex) {
  // Drop indexes
  await knex.raw('DROP INDEX IF EXISTS idx_security_logs_user_event');
  await knex.raw('DROP INDEX IF EXISTS idx_content_items_published');
  await knex.raw('DROP INDEX IF EXISTS idx_vendor_applications_status_year');

  // Remove category reference from teams
  await knex.schema.alterTable('teams', table => {
    table.dropColumn('category_id');
  });

  // Drop tables in reverse order
  await knex.schema.dropTableIfExists('report_executions');
  await knex.schema.dropTableIfExists('report_definitions');
  await knex.schema.dropTableIfExists('content_items');
  await knex.schema.dropTableIfExists('vendor_applications');
  await knex.schema.dropTableIfExists('security_incidents');
  await knex.schema.dropTableIfExists('security_logs');
  await knex.schema.dropTableIfExists('feature_flags');
  await knex.schema.dropTableIfExists('system_settings');
  await knex.schema.dropTableIfExists('team_categories');
};
