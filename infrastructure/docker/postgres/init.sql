-- OCF Database Schema Initialization
-- Based on ERD-006: Data Models

-- Enable PostGIS extension for geospatial data
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom ENUM types for roles and statuses
CREATE TYPE user_role AS ENUM ('guest', 'visitor', 'staff', 'lead', 'admin', 'developer');
CREATE TYPE staff_type AS ENUM ('staff', 'staff_so', 'vendor', 'vendor_so', 'entertainer', 'entertainer_so');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected', 'revoked');
CREATE TYPE privacy_level AS ENUM ('public', 'friends', 'crew', 'private');
CREATE TYPE notification_type AS ENUM ('email', 'sms', 'in_app');
CREATE TYPE crew_status AS ENUM ('active', 'inactive', 'archived');
CREATE TYPE booth_status AS ENUM ('active', 'inactive', 'pending', 'seasonal');

-- Users table (Core authentication and profile)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255), -- NULL for OAuth-only users
    role user_role DEFAULT 'guest',
    staff_type staff_type,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    display_name VARCHAR(100),
    avatar_url TEXT,
    bio TEXT,

    -- Privacy settings
    profile_privacy privacy_level DEFAULT 'public',
    location_privacy privacy_level DEFAULT 'friends',

    -- Authentication
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255),

    -- OAuth providers
    google_id VARCHAR(255) UNIQUE,
    facebook_id VARCHAR(255) UNIQUE,
    apple_id VARCHAR(255) UNIQUE,

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP WITH TIME ZONE,
    deleted_at TIMESTAMP WITH TIME ZONE -- Soft delete
);

-- Crews table
CREATE TABLE crews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    lead_id UUID REFERENCES users(id),
    status crew_status DEFAULT 'active',
    max_members INTEGER DEFAULT 50,
    logo_url TEXT,
    cover_image_url TEXT,

    -- Contact info
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),

    -- Settings
    is_public BOOLEAN DEFAULT TRUE,
    requires_approval BOOLEAN DEFAULT TRUE,

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    season_year INTEGER DEFAULT EXTRACT(YEAR FROM CURRENT_DATE)
);

-- Crew Members junction table
CREATE TABLE crew_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    crew_id UUID REFERENCES crews(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member', -- member, coordinator, lead
    status approval_status DEFAULT 'pending',
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP WITH TIME ZONE,
    approved_by UUID REFERENCES users(id),
    notes TEXT,

    UNIQUE(crew_id, user_id)
);

-- Vendor Booths table
CREATE TABLE vendor_booths (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id UUID REFERENCES users(id),
    crew_id UUID REFERENCES crews(id),
    booth_number VARCHAR(50),
    status booth_status DEFAULT 'pending',

    -- Location (PostGIS geometry)
    location GEOMETRY(Point, 4326),
    area GEOMETRY(Polygon, 4326),

    -- Details
    category VARCHAR(100), -- food, crafts, info, etc.
    website_url TEXT,
    social_media JSONB,
    hours_of_operation JSONB,

    -- Media
    logo_url TEXT,
    banner_url TEXT,
    gallery_urls TEXT[],

    -- Ratings
    average_rating DECIMAL(3, 2),
    total_reviews INTEGER DEFAULT 0,

    -- Historical tracking (never delete booth history)
    is_current BOOLEAN DEFAULT TRUE,
    year INTEGER DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Points of Interest (POIs)
CREATE TABLE pois (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(50) NOT NULL, -- restroom, medical, security, stage, etc.
    name VARCHAR(255) NOT NULL,
    description TEXT,
    location GEOMETRY(Point, 4326) NOT NULL,
    icon VARCHAR(50),

    -- Visibility
    is_public BOOLEAN DEFAULT TRUE,
    required_role user_role DEFAULT 'guest',

    -- Additional info
    amenities JSONB,
    hours JSONB,
    capacity INTEGER,

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Campsites table
CREATE TABLE campsites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    crew_id UUID REFERENCES crews(id),
    location GEOMETRY(Point, 4326),
    boundary GEOMETRY(Polygon, 4326),

    -- Details
    capacity INTEGER,
    amenities JSONB,
    rules TEXT,

    -- Privacy
    visibility privacy_level DEFAULT 'crew',

    -- Media
    photos TEXT[],

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Sessions (for JWT refresh tokens)
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) UNIQUE NOT NULL,
    device_info JSONB,
    ip_address INET,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP WITH TIME ZONE
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    subject VARCHAR(255),
    content TEXT NOT NULL,
    metadata JSONB,
    read_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Reviews table
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_booth_id UUID REFERENCES vendor_booths(id),
    user_id UUID REFERENCES users(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    content TEXT,
    photos TEXT[],
    helpful_count INTEGER DEFAULT 0,

    -- Moderation
    is_verified BOOLEAN DEFAULT FALSE,
    is_flagged BOOLEAN DEFAULT FALSE,
    moderated_at TIMESTAMP WITH TIME ZONE,
    moderated_by UUID REFERENCES users(id),

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(vendor_booth_id, user_id) -- One review per user per vendor
);

-- User Waypoints/Saved Locations
CREATE TABLE user_waypoints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    location GEOMETRY(Point, 4326) NOT NULL,
    icon VARCHAR(50),
    color VARCHAR(7), -- Hex color
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit Log table (for tracking important actions)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_crew_members_user ON crew_members(user_id);
CREATE INDEX idx_crew_members_crew ON crew_members(crew_id);
CREATE INDEX idx_vendor_booths_owner ON vendor_booths(owner_id);
CREATE INDEX idx_vendor_booths_location ON vendor_booths USING GIST(location);
CREATE INDEX idx_vendor_booths_area ON vendor_booths USING GIST(area);
CREATE INDEX idx_pois_location ON pois USING GIST(location);
CREATE INDEX idx_pois_type ON pois(type);
CREATE INDEX idx_campsites_location ON campsites USING GIST(location);
CREATE INDEX idx_reviews_vendor ON reviews(vendor_booth_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, read_at);
CREATE INDEX idx_user_waypoints_location ON user_waypoints USING GIST(location);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- Create update trigger for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply the trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_crews_updated_at BEFORE UPDATE ON crews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vendor_booths_updated_at BEFORE UPDATE ON vendor_booths
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pois_updated_at BEFORE UPDATE ON pois
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campsites_updated_at BEFORE UPDATE ON campsites
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some initial data for development
INSERT INTO users (email, role, first_name, last_name, display_name, password_hash)
VALUES
    ('admin@ocf.org', 'admin', 'Admin', 'User', 'Admin', crypt('admin123', gen_salt('bf'))),
    ('developer@ocf.org', 'developer', 'Dev', 'User', 'Developer', crypt('dev123', gen_salt('bf')));

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ocf_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO ocf_user;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO ocf_user;