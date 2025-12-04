# OCF Adventure Guide

A comprehensive fairground adventure and management system for the Oregon Country Fair, featuring custom vector-tile maps, team and crew management, vendor tracking, gamification features, and offline capabilities.

## Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Admin Features](#admin-features)
- [Architecture](#architecture)
- [Setup Instructions](#setup-instructions)
- [Access URLs and Credentials](#access-urls-and-credentials)
- [Development Workflow](#development-workflow)
- [Debugging Guide](#debugging-guide)
- [Logging Guide](#logging-guide)
- [Testing](#testing)
- [Known Issues](#known-issues)
- [Deployment](#deployment)

## Overview

### Key Features

- **Role-Based Access Control**: Guest, Visitor, Staff, Staff S.O., Lead, Admin, Developer roles
- **Teams & Crews Management**: Hierarchical organization with Teams managing multiple Crews
- **Adventure & Gamification**: Quests, achievements, discovery tracking, and points system
- **Offline Support**: Progressive Web App with service workers and IndexedDB caching
- **Vector Maps**: Custom MapLibre-compatible vector tiles for fair navigation
- **Vendor Tracking**: Historical booth data and vendor information management
- **Multi-Factor Authentication**: OAuth providers + TOTP 2FA support
- **Notification System**: Email, SMS, and in-app notifications
- **Amenity Tracking**: Real-time status of showers, restrooms, water stations
- **Social Features**: Reviews, ratings, and community engagement
- **Comprehensive Admin Tools**: Five specialized admin pages for system management

### Technology Stack

**Backend:**
- Node.js 18+ with TypeScript
- Express.js REST API
- GraphQL API with Apollo Server
- PostgreSQL 15+ with PostGIS for spatial data
- Redis 7+ for caching and sessions
- Knex.js for database migrations and query building
- JWT authentication with refresh tokens
- BullMQ for background jobs

**Frontend:**
- React 18 with TypeScript
- Material-UI (MUI) component library
- Redux Toolkit for state management
- React Query for data fetching
- MapLibre GL for vector map rendering
- React Router for navigation
- Workbox for PWA/offline support

**Infrastructure:**
- Docker & Docker Compose
- PostgreSQL with PostGIS extension
- Redis for caching
- MinIO for S3-compatible object storage
- TileServer GL for vector tile serving
- pgAdmin for database management

## Quick Start

### Prerequisites

- **Node.js 18+** (check with `node --version`)
- **Docker Desktop** (or Docker Engine + Docker Compose)
- **Git** for version control
- **A terminal/command line tool**

### Quick Setup (Docker - Recommended)

The fastest way to get started is using Docker Compose, which handles all services:

```bash
# 1. Clone and navigate to the directory
cd implementation

# 2. Copy environment file
cp .env.example .env

# 3. Start all services with Docker Compose
docker-compose up -d

# 4. Wait 30-60 seconds for services to initialize, then run migrations
docker-compose exec backend npm run migrate

# 5. Seed the database with test data
docker-compose exec backend npm run seed

# 6. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:4000
# GraphQL: http://localhost:4000/graphql
```

### Manual Setup (Without Docker)

If you prefer to run services locally without Docker:

**1. Install and Start Required Services:**

```bash
# Install and start PostgreSQL 15+ with PostGIS
# macOS (using Homebrew):
brew install postgresql@15 postgis
brew services start postgresql@15

# Ubuntu/Debian:
sudo apt-get install postgresql-15 postgresql-15-postgis-3
sudo systemctl start postgresql

# Install and start Redis
# macOS:
brew install redis
brew services start redis

# Ubuntu/Debian:
sudo apt-get install redis-server
sudo systemctl start redis
```

**2. Setup Database:**

```bash
# Run the setup script (creates database, user, extensions)
cd backend
chmod +x setup-database.sh
./setup-database.sh

# Or manually create the database:
psql -U postgres <<EOF
CREATE USER ocf_user WITH PASSWORD 'ocf_password';
CREATE DATABASE ocf_db OWNER ocf_user;
GRANT ALL PRIVILEGES ON DATABASE ocf_db TO ocf_user;
\c ocf_db
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
EOF
```

**3. Install Dependencies:**

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend/web
npm install
```

**4. Configure Environment:**

```bash
# Copy and edit environment file
cd backend
cp .env.example .env
# Edit .env with your database credentials if different
```

**5. Run Migrations and Seeds:**

```bash
cd backend
npm run migrate
npm run seed
```

**6. Start Development Servers:**

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend/web
npm start
```

## Admin Features

The OCF Adventure Guide includes a comprehensive admin panel with five specialized pages for managing the system. Admin users can access these features at http://localhost:3000/admin.

### Admin Dashboard

Central hub displaying:
- Quick links to all admin pages
- System statistics overview
- Team and crew management access
- User and vendor management
- Content and settings configuration

**Admin Page URLs:**
- Admin Dashboard: `/admin`
- Settings: `/admin/settings`
- Reports & Analytics: `/admin/reports`
- Content Management: `/admin/content`
- Vendor Management: `/admin/vendors`
- Security Management: `/admin/security`

### 1. Admin Settings (`/admin/settings`)

Comprehensive system configuration management with three main sections:

**Team Categories Management:**
- Create and manage team category classifications
- Configure category colors and icons
- Set display order and active status
- Organize teams into meaningful groups

**System Settings:**
- Configure application-wide settings by category (general, email, security, features, notifications, maps, storage)
- Set key-value pairs with type validation (string, number, boolean, JSON)
- Control public visibility and editability of settings
- Filter settings by category for easy management

**Feature Flags:**
- Enable/disable features without code deployment
- Configure rollout strategies (all users, percentage, whitelist, beta teams)
- Set environment-specific flags (development, staging, production, all)
- Toggle features instantly with visual indicators
- Schedule feature availability with start and end dates

**API Endpoints:**
- `GET /api/admin/settings/categories` - List all team categories
- `POST /api/admin/settings/categories` - Create new category
- `PUT /api/admin/settings/categories/:id` - Update category
- `DELETE /api/admin/settings/categories/:id` - Delete category
- `GET /api/admin/settings/system` - List all system settings
- `POST /api/admin/settings/system` - Create new setting
- `PUT /api/admin/settings/system/:key` - Update setting
- `DELETE /api/admin/settings/system/:key` - Delete setting
- `GET /api/admin/settings/features` - List all feature flags
- `POST /api/admin/settings/features` - Create new feature flag
- `PUT /api/admin/settings/features/:key` - Update feature flag
- `POST /api/admin/settings/features/:key/toggle` - Toggle feature flag on/off
- `DELETE /api/admin/settings/features/:key` - Delete feature flag

### 2. Admin Reports (`/admin/reports`)

Advanced analytics and reporting dashboard with visual charts:

**Dashboard Summary:**
- Total users, teams, vendors statistics
- Active sessions count
- Real-time system metrics

**User Analytics:**
- User distribution by role and staff type (pie charts)
- User growth over time (line charts)
- User activity tracking (login patterns, active users)
- Date range filtering for custom analysis
- Export data to CSV

**Team & Crew Statistics:**
- Total teams, active teams, recruiting teams
- Average team size metrics
- Teams by type and category (bar and pie charts)
- Crew statistics: total crews, active crews, crew members
- Crews by season breakdown

**Vendor Analytics:**
- Total vendors and active vendor counts
- Pending vendor applications
- Booth assignments and availability
- Product listings count
- Application status distribution (approved, pending, rejected)

**API Endpoints:**
- `GET /api/admin/reports/dashboard` - Dashboard summary
- `GET /api/admin/reports/users/stats` - User statistics
- `GET /api/admin/reports/users/growth` - User growth data
- `GET /api/admin/reports/users/activity` - User activity data
- `GET /api/admin/reports/teams/stats` - Team statistics
- `GET /api/admin/reports/crews/stats` - Crew statistics
- `GET /api/admin/reports/vendors/stats` - Vendor statistics

### 3. Admin Content (`/admin/content`)

Centralized content management system with four content types:

**Announcements:**
- Create system-wide announcements
- Target specific user roles
- Set publication status (draft, published, archived)
- Categorize announcements for organization
- Preview before publishing
- Schedule and expiration support

**FAQs:**
- Manage frequently asked questions
- Organize by categories
- Publish/unpublish individual FAQs
- Searchable knowledge base

**Pages:**
- Create custom static pages
- URL-friendly slugs for routing
- Rich content editing
- Version control and rollback

**Points of Interest (POIs):**
- Create and manage map POIs
- Set geographic coordinates (latitude/longitude)
- Categorize POIs (restrooms, water stations, emergency, etc.)
- Toggle active status for seasonal availability
- Integration with map layers

**API Endpoints:**
- `GET /api/admin/content/items` - List all content items (with filters)
- `POST /api/admin/content/items` - Create new content item
- `PUT /api/admin/content/items/:id` - Update content item
- `POST /api/admin/content/items/:id/publish` - Publish content
- `POST /api/admin/content/items/:id/unpublish` - Unpublish content
- `DELETE /api/admin/content/items/:id` - Delete content item
- `GET /api/admin/content/pois` - List all POIs
- `POST /api/admin/content/pois` - Create new POI
- `PUT /api/admin/content/pois/:id` - Update POI
- `DELETE /api/admin/content/pois/:id` - Delete POI
- `GET /api/admin/content/statistics` - Content statistics

### 4. Admin Vendors (`/admin/vendors`)

Complete vendor and application management:

**Vendor Applications:**
- Review pending vendor applications
- View application details (business name, type, description, contact info)
- Approve, reject, or request revisions
- Add review notes for record keeping
- Filter by application status
- Pagination for large datasets

**Vendor Profiles:**
- View all registered vendors
- Edit vendor information
- Toggle active/inactive status
- Delete vendor profiles
- Assign booths to vendors
- View business type and contact details

**Booth Management:**
- Assign booths to vendors with booth numbers
- Set geographic location (coordinates)
- Track booth assignments by season
- Historical booth data preservation

**Statistics:**
- Total vendor count and active vendors
- Pending applications needing review
- Booth assignments and availability
- Total product listings across vendors

**API Endpoints:**
- `GET /api/admin/vendors/applications` - List all applications
- `GET /api/admin/vendors/applications/:id` - Get single application
- `POST /api/admin/vendors/applications/:id/review` - Review application
- `GET /api/admin/vendors/profiles` - List all vendor profiles
- `GET /api/admin/vendors/profiles/:id` - Get vendor profile
- `PUT /api/admin/vendors/profiles/:id` - Update vendor profile
- `DELETE /api/admin/vendors/profiles/:id` - Delete vendor profile
- `POST /api/admin/vendors/booths/assign` - Assign booth to vendor
- `DELETE /api/admin/vendors/booths/:id` - Remove booth assignment
- `GET /api/admin/vendors/statistics` - Vendor statistics

### 5. Admin Security (`/admin/security`)

Security monitoring and incident management:

**Security Logs:**
- View all security events and access logs
- Filter by severity (info, warning, error, critical)
- Filter by event type
- View IP addresses and user information
- Timestamp tracking for all events
- Pagination for log history

**Security Incidents:**
- Create and track security incidents
- Set severity levels (low, medium, high, critical)
- Categorize incidents for organization
- Assign incidents to team members
- Track incident status (open, investigating, resolved, closed)
- Resolve incidents with resolution notes
- Complete incident lifecycle management

**Active Sessions:**
- View all active user sessions
- See user email, role, IP address
- Track last activity and expiration times
- Revoke individual sessions
- Revoke all sessions for a specific user
- Lock user accounts with reason tracking
- Unlock user accounts
- Force password reset for security

**Statistics:**
- Total security log entries
- Failed login attempts in last 24 hours
- Active security incidents count
- Suspicious IP addresses detected

**API Endpoints:**
- `GET /api/admin/security/logs` - List security logs
- `GET /api/admin/security/logs/:id` - Get single log entry
- `GET /api/admin/security/incidents` - List security incidents
- `POST /api/admin/security/incidents` - Create incident
- `PUT /api/admin/security/incidents/:id` - Update incident
- `POST /api/admin/security/incidents/:id/resolve` - Resolve incident
- `DELETE /api/admin/security/incidents/:id` - Delete incident
- `GET /api/admin/security/sessions` - List active sessions
- `DELETE /api/admin/security/sessions/:id` - Revoke session
- `DELETE /api/admin/security/sessions/user/:userId` - Revoke all user sessions
- `POST /api/admin/security/accounts/:userId/lock` - Lock user account
- `POST /api/admin/security/accounts/:userId/unlock` - Unlock user account
- `POST /api/admin/security/accounts/:userId/reset-password` - Reset user password
- `GET /api/admin/security/stats` - Security statistics

### Access Requirements

All admin features require:
- User must be authenticated with valid JWT token
- User role must be either `admin` or `developer`
- Admin middleware enforces role-based access control
- Unauthorized users are redirected to login or dashboard

For detailed API documentation, see [API Reference](docs/API_REFERENCE.md).
For comprehensive admin feature guide, see [Admin Features Documentation](docs/ADMIN_FEATURES.md).

## Architecture

### System Components

The OCF Adventure Guide consists of multiple interconnected services:

1. **Frontend Web App** (React) - User interface and map visualization
2. **Backend API** (Node.js/Express) - REST and GraphQL endpoints
3. **PostgreSQL Database** - Relational data with PostGIS for spatial queries
4. **Redis** - Session management and caching
5. **MinIO** - S3-compatible object storage for images and files
6. **TileServer GL** - Vector tile serving for maps
7. **pgAdmin** - Database management UI (development only)

### Service Communication

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ├─── HTTP/WebSocket ──→ ┌──────────────┐
       │                       │   Frontend   │
       │                       │  (React:3000)│
       └──────────────────────→└──────┬───────┘
                                      │
                              GraphQL/REST
                                      │
                              ┌───────▼────────┐
                              │    Backend     │
                              │ (Express:4000) │
                              └───────┬────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
            ┌───────▼───────┐ ┌──────▼──────┐ ┌───────▼──────┐
            │   PostgreSQL  │ │    Redis    │ │    MinIO     │
            │  (PostGIS)    │ │   :6379     │ │  :9000/:9001 │
            │     :5432     │ └─────────────┘ └──────────────┘
            └───────────────┘
                    │
            ┌───────▼───────┐
            │   pgAdmin     │
            │     :5050     │
            └───────────────┘
```

### Project Structure

```
implementation/
├── backend/                    # Node.js/Express backend
│   ├── src/
│   │   ├── api/               # GraphQL schemas & REST routes
│   │   │   ├── resolvers/     # GraphQL resolvers
│   │   │   ├── routes/        # Express REST routes
│   │   │   └── schema/        # GraphQL type definitions
│   │   ├── auth/              # Authentication & authorization
│   │   │   ├── jwt.ts         # JWT token management
│   │   │   ├── oauth/         # OAuth providers (Apple, Google)
│   │   │   └── two-factor.ts  # TOTP 2FA implementation
│   │   ├── database/          # Database layer
│   │   │   ├── migrations/    # Knex migrations
│   │   │   ├── seeds/         # Test data seeds
│   │   │   └── connection.ts  # Database connection
│   │   ├── models/            # Data models & schemas
│   │   ├── services/          # Business logic layer
│   │   ├── utils/             # Helper functions
│   │   └── index.ts           # Application entry point
│   ├── tests/                 # Backend tests
│   ├── knexfile.js            # Knex configuration
│   ├── tsconfig.json          # TypeScript configuration
│   └── package.json           # Backend dependencies
│
├── frontend/
│   └── web/                   # React web application
│       ├── src/
│       │   ├── components/    # Reusable UI components
│       │   ├── pages/         # Route pages
│       │   ├── services/      # API clients
│       │   ├── store/         # Redux store & slices
│       │   ├── utils/         # Frontend utilities
│       │   ├── App.tsx        # Root component
│       │   └── index.tsx      # Application entry
│       ├── public/            # Static assets
│       ├── tsconfig.json      # TypeScript configuration
│       └── package.json       # Frontend dependencies
│
├── infrastructure/
│   ├── docker/                # Docker configurations
│   ├── kubernetes/            # K8s manifests (future)
│   ├── terraform/             # Infrastructure as code (future)
│   └── tiles-server/          # Vector tile server config
│
├── docker-compose.yml         # Docker services definition
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Setup Instructions

See [Quick Start](#quick-start) section above for detailed setup instructions.

### Environment Configuration

The application uses environment variables for configuration. Copy `.env.example` to `.env` and configure:

**Database Configuration:**
```bash
DATABASE_URL=postgresql://ocf_user:ocf_password@localhost:5432/ocf_db
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10
```

**Redis Configuration:**
```bash
REDIS_URL=redis://localhost:6379
```

**Authentication:**
```bash
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-refresh-token-secret
REFRESH_TOKEN_EXPIRES_IN=30d
```

**OAuth Providers (Optional):**
```bash
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
APPLE_CLIENT_ID=com.yourcompany.ocfmaps
```

**Storage (MinIO/S3):**
```bash
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=ocf-assets
```

**Logging:**
```bash
LOG_LEVEL=debug          # Options: error, warn, info, debug
LOG_FILE=logs/app.log
```

## Access URLs and Credentials

### Application URLs

Once all services are running, access them at:

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | React web application |
| Backend API | http://localhost:4000 | REST API base URL |
| GraphQL Playground | http://localhost:4000/graphql | Interactive GraphQL IDE |
| pgAdmin | http://localhost:5050 | Database management UI |
| MinIO Console | http://localhost:9001 | Object storage management |
| TileServer | http://localhost:8080 | Vector tile server |

### Default Service Credentials

**PostgreSQL Database:**
- Host: `localhost`
- Port: `5432`
- Database: `ocf_db`
- Username: `ocf_user`
- Password: `ocf_password`

**pgAdmin:**
- Email: `admin@ocf.org`
- Password: `admin`

**MinIO:**
- Username: `minioadmin`
- Password: `minioadmin`

### Test User Accounts

All test accounts use the password: `Test123!`

| Email | Username | Role | Description |
|-------|----------|------|-------------|
| admin@ocf.test | fairadmin | Admin | Full system administrator |
| developer@ocf.test | developer | Developer | Developer with full access |
| security.lead@ocf.test | securitylead | Visitor | Security crew lead (pending) |
| security.staff@ocf.test | securitystaff | Visitor | Security staff member (pending) |
| security.so@ocf.test | securityso | Visitor | Security S.O. (pending) |
| sanitation.lead@ocf.test | sanitationlead | Visitor | Sanitation crew lead (pending) |
| sanitation.staff@ocf.test | sanitationstaff | Visitor | Sanitation staff (pending) |
| musician.lead@ocf.test | musicianslead | Visitor | Musicians crew lead (pending) |
| vendor.lead@ocf.test | vendorlead | Visitor | Vendors crew lead (pending) |
| guest@ocf.test | testguest | Guest | Basic guest account |

**Role Hierarchy:**
- **Guest**: Unauthenticated or minimal access
- **Visitor**: Authenticated fair visitor
- **Staff**: Crew member with operational duties
- **Staff S.O.**: Staff with Significant Other status
- **Lead**: Crew lead with management permissions
- **Admin**: System administrator
- **Developer**: Full system access for development

## Development Workflow

### Available NPM Scripts

**Backend (`/backend`):**
```bash
npm run dev              # Start development server with hot reload
npm run build            # Compile TypeScript to JavaScript
npm start                # Run production build
npm test                 # Run Jest tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Run tests with coverage report
npm run lint             # Run ESLint
npm run migrate          # Run database migrations
npm run migrate:make     # Create a new migration file
npm run migrate:rollback # Rollback last migration
npm run seed             # Run database seeds
```

**Frontend (`/frontend/web`):**
```bash
npm start                # Start development server (port 3000)
npm run build            # Create production build
npm test                 # Run Jest tests
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
npm run type-check       # Run TypeScript type checking
```

### Docker Commands

**Start all services:**
```bash
docker-compose up -d              # Start in detached mode
docker-compose up                 # Start with logs visible
docker-compose up -d backend      # Start specific service
```

**Stop services:**
```bash
docker-compose down               # Stop and remove containers
docker-compose down -v            # Stop and remove volumes (deletes data!)
docker-compose stop               # Stop without removing containers
```

**View logs:**
```bash
docker-compose logs               # View all logs
docker-compose logs -f            # Follow logs in real-time
docker-compose logs -f backend    # Follow specific service logs
docker-compose logs --tail=100 backend  # View last 100 lines
```

**Execute commands in containers:**
```bash
docker-compose exec backend bash          # Open bash in backend container
docker-compose exec backend npm run migrate  # Run migration in container
docker-compose exec postgres psql -U ocf_user -d ocf_db  # Access database
```

**Rebuild containers:**
```bash
docker-compose build                      # Rebuild all services
docker-compose build --no-cache backend  # Rebuild without cache
docker-compose up -d --build             # Rebuild and start
```

### Database Commands

**Migrations:**
```bash
# Create a new migration
cd backend
npm run migrate:make create_new_table

# Run all pending migrations
npm run migrate

# Rollback the last migration
npm run migrate:rollback

# Check migration status
npx knex migrate:status
```

**Seeds:**
```bash
# Run all seed files
npm run seed

# Create a new seed file (manually)
# Create file in backend/src/database/seeds/
```

**Direct database access:**
```bash
# Using Docker:
docker-compose exec postgres psql -U ocf_user -d ocf_db

# Using local PostgreSQL:
psql -U ocf_user -d ocf_db

# Common queries:
\dt                    # List all tables
\d+ users             # Describe users table
SELECT * FROM users LIMIT 5;
```

### Creating a New Feature

1. **Backend API:**
   - Add GraphQL schema in `backend/src/api/schema/`
   - Implement resolver in `backend/src/api/resolvers/`
   - Add service logic in `backend/src/services/`
   - Create models in `backend/src/models/`
   - Write tests in `backend/tests/`

2. **Frontend UI:**
   - Create components in `frontend/web/src/components/`
   - Add pages in `frontend/web/src/pages/`
   - Update Redux store in `frontend/web/src/store/`
   - Add API calls in `frontend/web/src/services/`
   - Write tests in `frontend/web/src/`

3. **Database Changes:**
   - Create migration: `npm run migrate:make add_feature_table`
   - Edit the migration file in `backend/src/database/migrations/`
   - Run migration: `npm run migrate`
   - Update seeds if needed for test data

## Debugging Guide

### Common Issues and Solutions

#### 1. Migration Errors

**Issue: "Migration table is corrupted" or migration history mismatches**

This typically happens when migration files are renamed or the history table doesn't match the actual files.

**Solution:**
```bash
# Option A: Reset migrations (development only!)
cd backend
docker-compose exec postgres psql -U ocf_user -d ocf_db -c "DROP TABLE IF EXISTS knex_migrations CASCADE;"
docker-compose exec backend npm run migrate

# Option B: Manually fix migration history
docker-compose exec postgres psql -U ocf_user -d ocf_db
# In psql:
SELECT * FROM knex_migrations ORDER BY id;
# Update incorrect entries to match actual filenames
UPDATE knex_migrations SET name = '000_setup_extensions.js' WHERE name = '001_enable_postgis.js';
```

**Issue: "Table already exists" during migration**

**Solution:**
```bash
# Drop specific tables and re-run migration
docker-compose exec postgres psql -U ocf_user -d ocf_db
# In psql:
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS ratings CASCADE;
# Then exit and re-run:
docker-compose exec backend npm run migrate
```

#### 2. Missing Dependencies in Container

**Issue: "Cannot find module 'bcryptjs'" or other missing modules**

**Solution:**
```bash
# Rebuild the backend container with fresh dependencies
docker-compose down
docker-compose build --no-cache backend
docker-compose up -d
```

#### 3. Port Conflicts

**Issue: "Port 3000/4000/5432 is already in use"**

**Solution:**
```bash
# Find what's using the port (macOS/Linux):
lsof -i :3000
lsof -i :4000
lsof -i :5432

# Kill the process:
kill -9 <PID>

# Or change ports in docker-compose.yml:
ports:
  - "3001:3000"  # Use 3001 instead of 3000
```

#### 4. Database Connection Errors

**Issue: "Connection refused" or "ECONNREFUSED"**

**Solution:**
```bash
# Check if PostgreSQL container is running:
docker-compose ps

# Check PostgreSQL logs:
docker-compose logs postgres

# Restart PostgreSQL:
docker-compose restart postgres

# Verify connection string in .env:
DATABASE_URL=postgresql://ocf_user:ocf_password@localhost:5432/ocf_db
# In Docker, use container name instead:
DATABASE_URL=postgresql://ocf_user:ocf_password@postgres:5432/ocf_db
```

#### 5. JSON Parsing Errors with curl

**Issue: Parse errors when sending JSON with special characters in passwords**

**Solution:**
```bash
# Use single quotes for outer JSON and escape inner quotes:
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!","username":"testuser"}'

# Or use a file:
echo '{"email":"test@test.com","password":"Test123!"}' > data.json
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d @data.json
```

#### 6. Frontend Build Errors

**Issue: "Module not found" or TypeScript errors**

**Solution:**
```bash
# Clear cache and reinstall:
cd frontend/web
rm -rf node_modules package-lock.json
npm install

# Clear React cache:
rm -rf node_modules/.cache
```

### Inspecting Containers

**View running containers:**
```bash
docker-compose ps
docker ps -a                    # All containers
```

**Inspect container details:**
```bash
docker inspect ocf-backend
docker-compose exec backend env  # View environment variables
```

**Check container resource usage:**
```bash
docker stats                     # Real-time resource usage
docker-compose top               # Process list for all services
```

**Access container shell:**
```bash
docker-compose exec backend bash
docker-compose exec postgres bash
```

**Copy files from/to container:**
```bash
# Copy from container:
docker cp ocf-backend:/app/logs/app.log ./local-app.log

# Copy to container:
docker cp ./config.json ocf-backend:/app/config.json
```

### Debugging Backend Code

**Enable debug mode:**
```bash
# In backend/.env:
LOG_LEVEL=debug
NODE_ENV=development

# Restart backend:
docker-compose restart backend
```

**Attach debugger:**
```bash
# Add to docker-compose.yml under backend service:
command: node --inspect=0.0.0.0:9229 dist/index.js
ports:
  - "9229:9229"

# In VS Code, use this launch.json:
{
  "type": "node",
  "request": "attach",
  "name": "Docker: Attach to Node",
  "port": 9229,
  "address": "localhost",
  "localRoot": "${workspaceFolder}/backend",
  "remoteRoot": "/app"
}
```

## Logging Guide

### Viewing Logs

**Docker Compose Logs:**
```bash
# View all service logs:
docker-compose logs

# Follow logs in real-time:
docker-compose logs -f

# View specific service:
docker-compose logs backend
docker-compose logs postgres
docker-compose logs redis

# Follow specific service:
docker-compose logs -f backend

# View last N lines:
docker-compose logs --tail=100 backend

# View logs since timestamp:
docker-compose logs --since 2024-01-01T00:00:00 backend

# View logs with timestamps:
docker-compose logs -t backend
```

**Backend Application Logs:**
```bash
# If LOG_FILE is configured in .env, view log file:
docker-compose exec backend cat /app/logs/app.log
docker-compose exec backend tail -f /app/logs/app.log

# Or copy log file locally:
docker cp ocf-backend:/app/logs/app.log ./app.log
```

**Database Logs:**
```bash
# PostgreSQL logs:
docker-compose logs postgres

# Query logs (if enabled):
docker-compose exec postgres tail -f /var/log/postgresql/postgresql-15-main.log
```

### Log Levels

The application uses Winston for logging with the following levels:

- **error**: Error messages only
- **warn**: Warnings and errors
- **info**: General information, warnings, and errors
- **debug**: Detailed debugging information (default in development)

**Configure log level in `.env`:**
```bash
LOG_LEVEL=debug          # For development
LOG_LEVEL=info           # For production
LOG_LEVEL=error          # For quiet production
```

### Common Log Patterns

**Successful startup:**
```
[INFO] Server starting...
[INFO] Connected to PostgreSQL database
[INFO] Connected to Redis
[INFO] GraphQL server ready at http://localhost:4000/graphql
[INFO] Server listening on port 4000
```

**Database connection issues:**
```
[ERROR] Failed to connect to database
[ERROR] Connection refused - is PostgreSQL running?
```

**Migration issues:**
```
[ERROR] Migration failed: <migration-name>
[ERROR] relation "table_name" already exists
```

**Authentication errors:**
```
[WARN] Failed login attempt for user: user@example.com
[ERROR] Invalid JWT token
[ERROR] Token expired
```

**API errors:**
```
[ERROR] GraphQL Error: <error-message>
[ERROR] Unhandled rejection: <error>
[WARN] Rate limit exceeded for IP: <ip-address>
```

### Debugging with Logs

**Enable verbose SQL logging:**
```javascript
// In backend/knexfile.js, add:
development: {
  // ... other config
  debug: true,  // Log all SQL queries
}
```

**Add custom debug logs:**
```typescript
import logger from './utils/logger';

logger.debug('Processing request', { userId, action });
logger.info('User logged in', { userId, email });
logger.warn('Deprecated API endpoint used', { endpoint });
logger.error('Database query failed', { error, query });
```

## Testing

### Backend Tests

```bash
cd backend

# Run all tests:
npm test

# Run tests in watch mode (re-runs on file changes):
npm run test:watch

# Run tests with coverage report:
npm run test:coverage

# Run specific test file:
npm test -- auth.test.ts

# Run tests matching a pattern:
npm test -- --testNamePattern="user authentication"
```

**Test structure:**
- Unit tests: `backend/tests/unit/`
- Integration tests: `backend/tests/integration/`
- Test utilities: `backend/tests/helpers/`

### Frontend Tests

```bash
cd frontend/web

# Run all tests:
npm test

# Run tests in watch mode:
npm test -- --watch

# Run tests with coverage:
npm test -- --coverage

# Run E2E tests with Cypress:
npm run cypress:open     # Opens Cypress UI
npm run cypress:run      # Runs Cypress headless
```

**Test structure:**
- Component tests: `frontend/web/src/**/*.test.tsx`
- E2E tests: `frontend/web/cypress/e2e/`
- Test utilities: `frontend/web/src/test-utils/`

### API Testing

**Using GraphQL Playground:**
1. Navigate to http://localhost:4000/graphql
2. Use the interactive interface to test queries and mutations
3. View schema documentation in the right panel

**Using curl:**
```bash
# REST API - Register user:
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!","username":"testuser"}'

# REST API - Login:
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!"}'

# GraphQL - Query users:
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"query":"{ users { id email username } }"}'
```

## Known Issues

### 1. Migration History Mismatches

**Problem:** Migration files were renamed during development, causing history table mismatches.

**Files affected:**
- Originally named `001_enable_postgis.js`, now `000_setup_extensions.js`
- History table may reference old names

**Fix:** See [Debugging Guide - Migration Errors](#1-migration-errors)

### 2. bcryptjs Dependency in Docker

**Problem:** The `bcryptjs` module may not be installed in the Docker container even though it's in package.json.

**Workaround:** Rebuild the container without cache:
```bash
docker-compose build --no-cache backend
docker-compose up -d
```

### 3. Reviews Table Conflicts

**Problem:** The reviews table may already exist from previous migrations, causing "table already exists" errors.

**Workaround:** Drop the table manually before re-running migrations:
```bash
docker-compose exec postgres psql -U ocf_user -d ocf_db -c "DROP TABLE IF EXISTS reviews CASCADE;"
docker-compose exec backend npm run migrate
```

### 4. Frontend Not Connecting to Backend

**Problem:** Frontend can't connect to backend API.

**Causes:**
- Backend not running
- Wrong API URL in frontend environment
- CORS issues

**Fix:**
1. Verify backend is running: `docker-compose ps`
2. Check backend logs: `docker-compose logs backend`
3. Verify REACT_APP_API_URL in frontend/.env or docker-compose.yml
4. Ensure CORS is configured in backend for http://localhost:3000

### 5. PostGIS Extension Not Enabled

**Problem:** Migrations fail with "PostGIS extension not found".

**Fix:**
```bash
# Connect to database and enable PostGIS:
docker-compose exec postgres psql -U ocf_user -d ocf_db
# In psql:
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
\q
```

### 6. pgAdmin Can't Connect to Database

**Problem:** pgAdmin shows "connection refused" when trying to connect to PostgreSQL.

**Fix:** When adding a server in pgAdmin, use these settings:
- **Host**: `postgres` (not `localhost`)
- **Port**: `5432`
- **Username**: `ocf_user`
- **Password**: `ocf_password`
- **Database**: `ocf_db`

The host must be `postgres` because that's the Docker service name.

## Deployment

### Production Build

**Backend:**
```bash
cd backend
npm run build              # Compiles TypeScript to JavaScript
npm start                  # Runs the compiled code
```

**Frontend:**
```bash
cd frontend/web
npm run build              # Creates optimized production build
# Serve the build folder with a static server or nginx
```

### Docker Deployment

**For production, create `docker-compose.prod.yml`:**
```yaml
version: '3.8'
services:
  # Same services as docker-compose.yml but with:
  # - No development volumes
  # - Production environment variables
  # - Optimized builds
  # - Resource limits
```

**Deploy:**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Variables for Production

**Critical production settings:**
```bash
# Security
NODE_ENV=production
JWT_SECRET=<strong-random-secret>
JWT_REFRESH_SECRET=<strong-random-secret>

# Database (use production credentials)
DATABASE_URL=postgresql://user:password@host:5432/dbname
DATABASE_POOL_MAX=20

# Redis
REDIS_URL=redis://redis-host:6379
REDIS_PASSWORD=<redis-password>

# Storage (S3 or MinIO)
S3_ENDPOINT=https://s3.amazonaws.com
S3_ACCESS_KEY=<access-key>
S3_SECRET_KEY=<secret-key>
S3_BUCKET=ocf-production-assets

# Logging
LOG_LEVEL=info
SENTRY_DSN=<your-sentry-dsn>

# Email/SMS (configure your providers)
SENDGRID_API_KEY=<your-key>
TWILIO_ACCOUNT_SID=<your-sid>
TWILIO_AUTH_TOKEN=<your-token>
```

### Kubernetes Deployment (Future)

Kubernetes manifests will be added in `infrastructure/kubernetes/` for:
- Deployments
- Services
- Ingress
- ConfigMaps
- Secrets
- Persistent Volume Claims

```bash
# When ready:
kubectl apply -f infrastructure/kubernetes/
```

### Health Checks

The backend provides health check endpoints:

```bash
# Basic health check:
curl http://localhost:4000/health

# Detailed health check (includes database, redis):
curl http://localhost:4000/health/detailed
```

## Database Backup and Restore

### Backup

**Backup PostgreSQL database:**
```bash
# Using Docker:
docker-compose exec postgres pg_dump -U ocf_user ocf_db > backup.sql

# Or with timestamp:
docker-compose exec postgres pg_dump -U ocf_user ocf_db > "backup_$(date +%Y%m%d_%H%M%S).sql"

# Backup with compression:
docker-compose exec postgres pg_dump -U ocf_user ocf_db | gzip > backup.sql.gz
```

### Restore

**Restore PostgreSQL database:**
```bash
# Using Docker:
cat backup.sql | docker-compose exec -T postgres psql -U ocf_user -d ocf_db

# From compressed backup:
gunzip -c backup.sql.gz | docker-compose exec -T postgres psql -U ocf_user -d ocf_db
```

## Contributing

### Development Guidelines

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Follow code style:**
   - Use TypeScript for all new code
   - Follow existing naming conventions
   - Add JSDoc comments for functions
   - Run linter before committing: `npm run lint`

3. **Write tests:**
   - Add unit tests for new functions
   - Add integration tests for API endpoints
   - Ensure tests pass: `npm test`

4. **Update documentation:**
   - Update README if adding new features
   - Add inline comments for complex logic
   - Update ERD documents if changing architecture

5. **Submit a pull request:**
   - Provide clear description of changes
   - Reference any related issues
   - Ensure all tests pass
   - Request review from team members

### Code Style

**TypeScript/JavaScript:**
- Use ES6+ features
- Prefer `const` over `let`, avoid `var`
- Use arrow functions for callbacks
- Use async/await over promises where possible
- Use meaningful variable and function names

**Database:**
- Use migrations for all schema changes
- Never modify existing migrations
- Add rollback logic to migrations
- Use transactions for related changes

**API Design:**
- Follow RESTful conventions
- Use proper HTTP status codes
- Validate all inputs
- Document endpoints with examples

## Support and Resources

### Documentation

- **ERD Documents**: Located in `/spec/` directory (parent folder)
  - ERD-001 through ERD-015 contain detailed system specifications
  - See `/spec/CLAUDE.md` for overview

- **API Documentation**:
  - GraphQL: http://localhost:4000/graphql (interactive)
  - REST: TBD - Swagger/OpenAPI documentation planned

### Getting Help

1. **Check this README** for setup and common issues
2. **Check ERD documents** for architectural decisions
3. **View logs** using Docker Compose commands
4. **Check GitHub Issues** (if applicable)
5. **Contact the development team**

### Useful Commands Quick Reference

```bash
# Start everything:
docker-compose up -d

# View logs:
docker-compose logs -f backend

# Run migrations:
docker-compose exec backend npm run migrate

# Seed database:
docker-compose exec backend npm run seed

# Access database:
docker-compose exec postgres psql -U ocf_user -d ocf_db

# Restart a service:
docker-compose restart backend

# Stop everything:
docker-compose down

# Stop and delete data:
docker-compose down -v
```

## License

[Add license information here]

## Acknowledgments

- Oregon Country Fair community
- All contributors to this project
- Open source libraries and tools used