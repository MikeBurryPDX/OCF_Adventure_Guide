exports.up = async function(knex) {
  // PostgreSQL doesn't support ALTER TYPE directly for enums
  // We need to create a new enum, update the column, and drop the old enum

  await knex.raw(`
    -- Create new enum type with updated values
    CREATE TYPE staff_type_new AS ENUM ('staff', 'staff_so', 'vendor', 'vendor_so', 'entertainer', 'entertainer_so');

    -- Convert existing values to new enum values (set to null if no mapping)
    -- This handles any existing data in the database
    ALTER TABLE users
      ALTER COLUMN staff_type TYPE staff_type_new
      USING CASE
        WHEN staff_type::text = 'vendor' THEN 'vendor'::staff_type_new
        WHEN staff_type::text IN ('security', 'medical', 'performer', 'volunteer', 'coordinator') THEN 'staff'::staff_type_new
        ELSE NULL
      END;

    -- Drop the old enum type
    DROP TYPE staff_type;

    -- Rename the new enum type to the original name
    ALTER TYPE staff_type_new RENAME TO staff_type;
  `);
};

exports.down = async function(knex) {
  // Revert to original enum values
  await knex.raw(`
    -- Create old enum type
    CREATE TYPE staff_type_old AS ENUM ('security', 'medical', 'vendor', 'performer', 'volunteer', 'coordinator');

    -- Convert back to old enum values
    ALTER TABLE users
      ALTER COLUMN staff_type TYPE staff_type_old
      USING CASE
        WHEN staff_type::text = 'vendor' THEN 'vendor'::staff_type_old
        WHEN staff_type::text IN ('staff', 'staff_so', 'vendor_so', 'entertainer', 'entertainer_so') THEN 'security'::staff_type_old
        ELSE NULL
      END;

    -- Drop the current enum type
    DROP TYPE staff_type;

    -- Rename the old enum type back
    ALTER TYPE staff_type_old RENAME TO staff_type;
  `);
};