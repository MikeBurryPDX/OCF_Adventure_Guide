#!/bin/bash

# Database setup script for OCF Adventure Guide
# Run this script to create the database, user, and necessary extensions

echo "🔧 Setting up OCF Adventure Guide database..."

# Check if PostgreSQL is running
if ! pg_isready -q; then
    echo "❌ PostgreSQL is not running. Please start PostgreSQL first."
    exit 1
fi

echo "📦 Creating database user and database..."

# Create user and database (will fail gracefully if they already exist)
psql -U postgres <<EOF
-- Create user if not exists
DO
\$do\$
BEGIN
   IF NOT EXISTS (
      SELECT FROM pg_catalog.pg_roles
      WHERE  rolname = 'ocf_user') THEN
      CREATE USER ocf_user WITH PASSWORD 'ocf_password';
   END IF;
END
\$do\$;

-- Create database if not exists
SELECT 'CREATE DATABASE ocf_db OWNER ocf_user'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ocf_db')\gexec

-- Grant all privileges
GRANT ALL PRIVILEGES ON DATABASE ocf_db TO ocf_user;
EOF

echo "🗺️ Setting up PostGIS extension..."

# Connect to the database and create PostGIS extension
psql -U postgres -d ocf_db <<EOF
-- Create PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Grant usage on schemas
GRANT ALL ON SCHEMA public TO ocf_user;
GRANT CREATE ON SCHEMA public TO ocf_user;

-- Ensure ocf_user can create and use PostGIS objects
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ocf_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO ocf_user;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO ocf_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO ocf_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO ocf_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO ocf_user;
EOF

echo "✅ Database setup complete!"
echo ""
echo "📊 Database Details:"
echo "  - Database: ocf_db"
echo "  - User: ocf_user"
echo "  - Password: ocf_password"
echo "  - Host: localhost"
echo "  - Port: 5432"
echo ""
echo "🚀 You can now run migrations with: npm run migrate"
echo "🌱 And seed the database with: npm run seed"