# OCF Adventure Guide - Admin Features Documentation

## Table of Contents

- [Overview](#overview)
- [Access and Authentication](#access-and-authentication)
- [Admin Dashboard](#admin-dashboard)
- [Settings Management](#settings-management)
- [Reports and Analytics](#reports-and-analytics)
- [Content Management](#content-management)
- [Vendor Management](#vendor-management)
- [Security Management](#security-management)
- [User Guide](#user-guide)
- [Configuration](#configuration)
- [Security Considerations](#security-considerations)

## Overview

The OCF Adventure Guide includes a comprehensive administrative interface consisting of five specialized pages, each designed to manage specific aspects of the system. These tools provide administrators with complete control over content, users, vendors, system settings, and security.

### Key Capabilities

- **System Configuration**: Manage system-wide settings, team categories, and feature flags
- **Analytics and Reporting**: View detailed metrics on users, teams, crews, and vendors
- **Content Management**: Create and manage announcements, FAQs, pages, and POIs
- **Vendor Management**: Review applications, manage vendor profiles, and assign booths
- **Security Monitoring**: Track security events, manage incidents, and control user sessions

### Admin Page Structure

```
/admin - Admin Dashboard (landing page)
├── /admin/settings - Settings Management
├── /admin/reports - Reports & Analytics
├── /admin/content - Content Management
├── /admin/vendors - Vendor Management
└── /admin/security - Security Management
```

## Access and Authentication

### Role Requirements

All admin features require:
- Valid authentication (JWT token)
- User role must be `admin` or `developer`
- Active, non-locked account

### Middleware Protection

The admin routes are protected by two middleware layers:

1. **Authentication Middleware** (`authenticate`): Verifies JWT token validity
2. **Admin Middleware** (`requireAdmin`): Checks user role is admin or developer

```typescript
// Example: Admin route protection
router.use(authenticate);
router.use(requireAdmin);
```

### Accessing Admin Panel

1. Navigate to `http://localhost:3000/admin`
2. If not authenticated, redirected to `/login`
3. If authenticated but not admin/developer, redirected to `/dashboard`
4. If authenticated and authorized, admin dashboard loads

## Admin Dashboard

The admin dashboard serves as the central hub for all administrative functions.

### Features

**Navigation Cards:**
- Team Management
- User Management
- Map Management
- Crew Management
- Vendor Management
- Content Management
- Reports & Analytics
- Security Settings
- System Settings

**Developer Tools** (developer role only):
- GraphQL Playground link
- API Documentation
- Database Manager
- Vendor Scraper

### UI Components

```typescript
interface AdminDashboardProps {
  user: {
    id: string;
    email: string;
    role: 'admin' | 'developer';
  };
}
```

**Display Elements:**
- User information header
- Logout button
- Grid of feature cards with icons
- Color-coded categories
- Quick action buttons

## Settings Management

**URL**: `/admin/settings`

The Settings page provides comprehensive system configuration through three main tabs:

### 1. Team Categories

Manage team category classifications used throughout the system.

**Features:**
- Create new categories
- Edit existing categories
- Delete unused categories
- Set display order
- Toggle active status
- Configure colors and icons

**Data Fields:**
- `name` (required): Category display name
- `description`: Category description
- `icon`: Material icon name
- `color`: Hex color code
- `display_order`: Sort order (integer)
- `is_active`: Active status (boolean)

**UI/UX:**
- Table view with sortable columns
- Color preview squares
- Active/Inactive status chips
- Edit and Delete action buttons
- Modal dialog for create/edit forms
- Color picker for category colors

**Use Cases:**
- Organize teams into logical groups (Operations, Entertainment, Vendors)
- Visual categorization with colors
- Control team grouping in reports and listings

### 2. System Settings

Configure application-wide settings with type safety and validation.

**Features:**
- Create key-value settings
- Filter by category
- Type validation (string, number, boolean, JSON)
- Public visibility control
- Editability control
- Multi-category organization

**Categories:**
- `general`: General application settings
- `email`: Email configuration
- `security`: Security parameters
- `features`: Feature toggles
- `notifications`: Notification settings
- `maps`: Map configuration
- `storage`: Storage settings

**Data Fields:**
- `key` (required, unique): Setting identifier
- `value` (required): Setting value
- `type`: Data type (string, number, boolean, json)
- `description`: Setting description
- `category`: Setting category
- `is_public`: Accessible without authentication
- `is_editable`: Can be modified after creation

**UI/UX:**
- Table view with key, value, type columns
- Category filter dropdown
- Type chips for visual identification
- Public/Editable status indicators
- Truncated values with tooltips
- Modal dialog for create/edit

**Example Settings:**
```json
{
  "key": "max_upload_size",
  "value": "10485760",
  "type": "number",
  "description": "Maximum file upload size in bytes",
  "category": "storage",
  "is_public": false,
  "is_editable": true
}
```

### 3. Feature Flags

Enable/disable features dynamically without code deployment.

**Features:**
- Toggle features on/off instantly
- Gradual rollout strategies
- Environment-specific flags
- Scheduled feature releases
- Beta testing support

**Rollout Strategies:**
- `all`: Enable for all users
- `percentage`: Enable for X% of users
- `whitelist`: Enable for specific users/teams
- `beta`: Enable for beta test teams

**Environments:**
- `all`: All environments
- `development`: Dev environment only
- `staging`: Staging environment only
- `production`: Production environment only

**Data Fields:**
- `name` (required): Feature display name
- `key` (required, unique): Feature identifier
- `description`: Feature description
- `is_enabled`: Current status
- `rollout_strategy`: Rollout strategy
- `rollout_config`: Strategy configuration (JSON)
- `environment`: Target environment
- `start_date`: Feature start date (optional)
- `end_date`: Feature end date (optional)

**UI/UX:**
- Table view with name, key, status columns
- Enabled/Disabled status chips with toggle icons
- Rollout strategy badges
- Environment chips
- Toggle button for quick enable/disable
- Modal dialog for configuration

**Example Feature Flag:**
```json
{
  "name": "New Map Layer",
  "key": "new_map_layer",
  "description": "Enable new satellite map layer",
  "is_enabled": true,
  "rollout_strategy": "percentage",
  "rollout_config": {
    "percentage": 50
  },
  "environment": "production"
}
```

## Reports and Analytics

**URL**: `/admin/reports`

Comprehensive analytics dashboard with visual charts and graphs.

### Dashboard Summary

**Key Metrics Cards:**
- Total Users
- Total Teams
- Total Vendors
- Active Sessions

These provide at-a-glance system health metrics.

### Date Range Filtering

Global date range selector affects:
- User growth charts
- User activity charts
- Custom report exports

**Default Range**: Last 30 days

### User Analytics Tab

**Available Reports:**

1. **Users by Role** (Pie Chart)
   - Distribution across Guest, Visitor, Staff, Admin, Developer
   - Percentage breakdown
   - Color-coded segments

2. **Users by Staff Type** (Bar Chart)
   - Staff, Staff S.O., Vendor, Vendor S.O., Entertainer, Entertainer S.O.
   - Count display
   - Horizontal bar chart

3. **User Growth** (Line Chart)
   - New users per day/week/month
   - Total users cumulative
   - Dual Y-axis display
   - Export to CSV capability

4. **User Activity** (Line Chart)
   - Daily login counts
   - Active users per day
   - Trend visualization
   - Export to CSV capability

**UI Features:**
- Interactive charts (hover for details)
- Recharts library for visualizations
- Export buttons for CSV download
- Responsive design for all screen sizes

### Team & Crew Stats Tab

**Team Statistics:**
- Total teams count
- Active teams count
- Recruiting teams count
- Average team size

**Team Visualizations:**
- Teams by Type (Bar Chart): Staff, Vendor, Entertainer
- Teams by Category (Pie Chart): Category distribution

**Crew Statistics:**
- Total crews count
- Active crews count
- Total crew members
- Average crew size
- Crews by Season (Bar Chart)

**Use Cases:**
- Monitor team growth
- Identify recruiting needs
- Track crew capacity
- Season-over-season comparison

### Vendor Analytics Tab

**Vendor Metrics:**
- Total vendors
- Active vendors
- Pending applications
- Total booths
- Vendors with booths
- Total products

**Application Status** (Pie Chart):
- Approved applications (green)
- Pending applications (orange)
- Rejected applications (red)

**Vendor Overview** (Bar Chart):
- Total vendors vs Active vs With Booths
- Comparative visualization

**Use Cases:**
- Track vendor onboarding
- Monitor application pipeline
- Identify booth availability
- Product catalog growth

## Content Management

**URL**: `/admin/content`

Centralized content management system with four content types.

### Content Statistics

Dashboard shows:
- Total content items
- Published items (green)
- Draft items (orange)
- Active POIs

### Announcements Tab

Create and manage system-wide announcements.

**Features:**
- Rich text content
- Target role specification
- Publication status control
- Category organization
- Scheduling support

**Data Fields:**
- `type`: "announcement"
- `title` (required): Announcement title
- `slug` (required): URL-friendly identifier
- `content` (required): Main content (supports Markdown)
- `excerpt`: Short preview text
- `status`: draft, published, archived
- `category`: Organization category
- `target_roles`: Array of role names
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

**UI/UX:**
- Table view with title, category, status, date
- Status chips (Draft=orange, Published=green, Archived=grey)
- Filter by status dropdown
- Publish/Unpublish toggle buttons
- Edit and Delete actions
- Modal dialog for create/edit with rich text editor

**Workflow:**
1. Create announcement in draft status
2. Preview content
3. Publish when ready
4. Unpublish or archive when outdated

### FAQs Tab

Manage frequently asked questions.

**Features:**
- Question and answer format
- Category organization
- Publish/unpublish control
- Searchable knowledge base

**Data Fields:**
- `type`: "faq"
- `title` (required): Question text
- `content` (required): Answer text
- `category`: FAQ category
- `status`: draft, published, archived

**UI/UX:**
- Table view with question, category, status
- Category grouping
- Quick publish/unpublish
- Drag-and-drop reordering (future)

**Use Cases:**
- Reduce support tickets
- Provide self-service help
- Document common questions
- Seasonal FAQ updates

### Pages Tab

Create custom static pages for the application.

**Features:**
- Full-page content
- URL slug routing
- Rich content editing
- SEO metadata (future)

**Data Fields:**
- `type`: "page"
- `title` (required): Page title
- `slug` (required): URL path (e.g., "about-us")
- `content` (required): Page content
- `status`: draft, published, archived

**UI/UX:**
- Table view with title, slug, status
- Slug displayed in monospace font
- Content preview on hover
- Modal dialog with large text area

**Use Cases:**
- About page
- Terms of service
- Privacy policy
- Fair information pages

### Points of Interest (POIs) Tab

Manage map POIs with geographic coordinates.

**Features:**
- Geographic coordinate specification
- Category classification
- Active status toggle
- Map integration

**Data Fields:**
- `name` (required): POI name
- `category` (required): POI type
- `description`: Detailed description
- `location` (required): GeoJSON Point
  - `type`: "Point"
  - `coordinates`: [longitude, latitude]
- `is_active`: Visibility toggle

**Categories:**
- Restrooms
- Water stations
- Emergency services
- Information booths
- Parking areas
- Stages
- Custom categories

**UI/UX:**
- Table view with name, category, location, status
- Coordinates displayed in decimal degrees
- Active/Inactive status chips
- Modal dialog with lat/long inputs
- Active checkbox for seasonal control

**Location Format:**
```json
{
  "type": "Point",
  "coordinates": [-123.456789, 44.123456]
}
```

**Use Cases:**
- Populate map with amenities
- Seasonal POI activation
- Emergency response planning
- Visitor navigation

## Vendor Management

**URL**: `/admin/vendors`

Complete vendor lifecycle management from application to booth assignment.

### Vendor Statistics

Dashboard cards display:
- Total vendors (with active count)
- Pending applications (orange highlight)
- Assigned booths (green)
- Total products

### Vendor Applications Tab

Review and process vendor applications.

**Features:**
- Application queue management
- Detailed application viewing
- Approve/reject/revise workflow
- Review notes tracking
- Status filtering

**Application Data:**
- `business_name`: Vendor business name
- `business_type`: Type of business
- `email`: Contact email
- `phone`: Contact phone (optional)
- `website`: Business website (optional)
- `description`: Business description
- `status`: pending, approved, rejected, revision_requested
- `review_notes`: Admin notes
- `created_at`: Application date

**UI/UX:**
- Table view with business name, type, email, status, date
- Status filter dropdown
- Status chips color-coded
- View/Review button opens dialog
- Pagination (50 per page)

**Review Dialog:**
- Display all application details
- Review notes text area
- Three action buttons:
  - Request Revision (orange)
  - Reject (red)
  - Approve (green)

**Workflow:**
1. Vendor submits application
2. Application appears in pending queue
3. Admin reviews application details
4. Admin approves, rejects, or requests revision
5. Vendor receives notification
6. Approved vendors create profile

**Review Considerations:**
- Business legitimacy
- Fit with fair values
- Product/service quality
- Past participation (if applicable)
- Fair diversity goals

### Vendor Profiles Tab

Manage active vendor profiles and booth assignments.

**Features:**
- View all vendors
- Edit vendor information
- Activate/deactivate vendors
- Delete profiles
- Assign booths
- View business details

**Profile Data:**
- `business_name`: Vendor name
- `business_type`: Business category
- `email`: Contact email
- `phone`: Contact phone
- `website`: Website URL
- `description`: Business description
- `is_active`: Active status

**UI/UX:**
- Table view with name, type, email, phone, status
- Active/Inactive status chips
- Action buttons:
  - View (eye icon)
  - Assign Booth (location icon)
  - Toggle Active (checkmark/cancel icon)
  - Delete (trash icon)
- Pagination (50 per page)

**Profile View Dialog:**
- Read-only view of all vendor details
- Clean layout with labeled fields
- Close button

**Toggle Active:**
- Deactivates vendor without deleting
- Preserves historical data
- Can be reactivated later

### Booth Assignment

Assign physical booth locations to vendors.

**Features:**
- Booth number assignment
- Geographic coordinates
- Season tracking
- Multiple booths per vendor (future)

**Booth Data:**
- `vendor_id`: Associated vendor
- `booth_number` (required): Booth identifier
- `location`: GeoJSON Point coordinates
- `season`: Fair season year
- `notes`: Additional information (future)

**UI/UX:**
- Modal dialog from vendor profile
- Booth number text input
- Season number input (default: current year)
- Latitude input (decimal degrees)
- Longitude input (decimal degrees)
- Assign button

**Workflow:**
1. Click location icon on vendor row
2. Booth assignment dialog opens
3. Enter booth number (e.g., "A-123")
4. Enter coordinates (or use map picker - future)
5. Confirm season year
6. Click Assign Booth
7. Booth appears on map
8. Vendor can see booth location

**Coordinate Sources:**
- GPS measurement
- Satellite imagery
- Previous year data
- Fair map documents

**Use Cases:**
- Fair setup coordination
- Vendor location communication
- Navigation assistance
- Historical booth tracking

## Security Management

**URL**: `/admin/security`

Comprehensive security monitoring and incident management.

### Security Statistics

Dashboard cards display:
- Total security logs
- Failed login attempts (24h) - red alert
- Active incidents - orange warning
- Suspicious IPs detected - red alert

### Security Logs Tab

Monitor all security events and access logs.

**Features:**
- Comprehensive event logging
- Severity filtering
- Event type categorization
- IP address tracking
- User association
- Timestamp precision

**Log Data:**
- `event_type`: Type of security event
- `severity`: info, warning, error, critical
- `description`: Event details
- `ip_address`: Source IP
- `user_id`: Associated user (if applicable)
- `metadata`: Additional context (JSON)
- `created_at`: Event timestamp

**Event Types:**
- login_success
- login_failed
- password_reset
- account_locked
- session_created
- session_revoked
- permission_denied
- suspicious_activity
- data_access
- admin_action

**UI/UX:**
- Table view with timestamp, severity, type, description, IP, user
- Severity chips color-coded
- Severity filter dropdown
- Pagination (50 per page)
- Timestamps in local timezone
- IP addresses in monospace font

**Use Cases:**
- Security monitoring
- Incident investigation
- Compliance auditing
- Threat detection
- Access pattern analysis

### Security Incidents Tab

Track and manage security incidents.

**Features:**
- Incident creation
- Severity classification
- Status tracking
- Assignment capability
- Resolution workflow
- Historical record

**Incident Data:**
- `title` (required): Incident summary
- `description` (required): Detailed description
- `severity`: low, medium, high, critical
- `category`: Incident type
- `status`: open, investigating, resolved, closed
- `affected_user_id`: User involved (optional)
- `assigned_to`: Assigned admin (optional)
- `resolution_notes`: Resolution details (optional)
- `created_at`: Incident creation time
- `resolved_at`: Resolution time (optional)

**UI/UX:**
- Table view with title, severity, status, category, date
- Severity chips color-coded (critical=red, high=orange, etc.)
- Status chips color-coded (resolved=green, investigating=orange, etc.)
- Filter by status dropdown
- Filter by severity dropdown
- Create Incident button
- Action buttons: Edit, Resolve, Delete

**Incident Dialog:**
- Title text input
- Description textarea (required)
- Severity dropdown
- Category text input
- Affected User ID (optional)
- Assigned To user selector (future)

**Workflow:**
1. Security event detected
2. Admin creates incident
3. Set severity and category
4. Assign to team member (optional)
5. Update status as investigation progresses
6. Add resolution notes
7. Mark as resolved
8. Close incident

**Severity Guidelines:**
- **Critical**: Immediate threat to system security
- **High**: Significant security concern requiring prompt attention
- **Medium**: Security issue requiring investigation
- **Low**: Minor security concern for monitoring

### Active Sessions Tab

Monitor and manage user sessions.

**Features:**
- Real-time session viewing
- Session revocation
- Bulk user session management
- Account locking
- Password reset forcing

**Session Data:**
- `user_email`: User account
- `user_role`: User role
- `ip_address`: Session IP
- `last_activity`: Last activity timestamp
- `expires_at`: Session expiration
- `user_agent`: Browser/device (future)

**UI/UX:**
- Table view with user, role, IP, last activity, expiration
- Role chips color-coded
- Timestamps in relative format
- Action buttons:
  - Revoke Session (trash icon)
  - Revoke All User Sessions (block icon)
  - Lock Account (lock icon)
  - Reset Password (key icon)
- Pagination (50 per page)

**Security Actions:**

**1. Revoke Session:**
- Immediately terminates single session
- User logged out on next request
- Confirmation dialog required

**2. Revoke All User Sessions:**
- Terminates all sessions for user
- Forces re-authentication
- Useful for compromised accounts
- Confirmation with user email

**3. Lock Account:**
- Disables all authentication
- Prompts for lock reason
- Reason stored in audit log
- Unlock capability available

**4. Reset Password:**
- Generates temporary password
- Forces password change on next login
- Temporary password displayed to admin
- Confirmation dialog required

**Use Cases:**
- Suspicious activity response
- Compromised account remediation
- Policy violation enforcement
- Support ticket resolution
- Proactive security measures

## User Guide

### Getting Started

**Initial Setup:**

1. Log in with admin account
2. Navigate to `/admin`
3. Review dashboard overview
4. Access specific management pages

**Common Tasks:**

**Configure System Settings:**
1. Go to Settings → System Settings
2. Click "Add Setting"
3. Enter key, value, type, category
4. Set visibility and editability
5. Save setting

**Create Announcement:**
1. Go to Content → Announcements tab
2. Click "Add Announcement"
3. Enter title, slug, content
4. Set category and status
5. Optionally target specific roles
6. Save and publish

**Review Vendor Application:**
1. Go to Vendors → Applications tab
2. Filter by "pending" status
3. Click view icon on application
4. Review application details
5. Add review notes
6. Click Approve, Reject, or Request Revision

**Assign Vendor Booth:**
1. Go to Vendors → Vendor Profiles tab
2. Find vendor in list
3. Click location icon
4. Enter booth number and coordinates
5. Confirm season year
6. Click Assign Booth

**Monitor Security:**
1. Go to Security → Security Logs tab
2. Filter by severity if needed
3. Review recent events
4. Create incident if needed
5. Take action on active sessions

### Best Practices

**Settings Management:**
- Use descriptive key names
- Document setting purposes in descriptions
- Test setting changes in staging first
- Keep sensitive settings private
- Review settings periodically

**Content Management:**
- Draft content before publishing
- Preview content before making public
- Use categories consistently
- Archive outdated content instead of deleting
- Schedule announcements appropriately

**Vendor Management:**
- Review applications promptly
- Provide clear rejection reasons
- Keep booth assignments current
- Verify coordinates before assigning
- Maintain vendor communication

**Security Management:**
- Review security logs daily
- Respond to critical incidents immediately
- Document incident resolutions
- Regular session audits
- Keep track of suspicious patterns

### Troubleshooting

**Cannot Access Admin:**
- Verify user role is admin or developer
- Check JWT token validity
- Confirm account is not locked
- Clear browser cache and cookies

**Settings Not Saving:**
- Check for duplicate keys
- Verify value matches selected type
- Ensure required fields are filled
- Check network connection

**Content Not Publishing:**
- Verify status is set to "published"
- Check slug is unique
- Ensure required fields complete
- Review for validation errors

**Booth Assignment Fails:**
- Verify booth number is unique
- Check coordinate format (decimal degrees)
- Ensure vendor exists
- Verify season is valid year

## Configuration

### Environment Variables

Admin features use standard application environment variables:

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m

# Redis (for sessions)
REDIS_URL=redis://localhost:6379

# Server
PORT=4000
NODE_ENV=production
```

### Feature Flags Configuration

Feature flags can be used to control admin feature availability:

```json
{
  "key": "admin_reports_enabled",
  "is_enabled": true,
  "rollout_strategy": "all",
  "environment": "production"
}
```

### System Settings Examples

**Email Configuration:**
```json
{
  "key": "smtp_host",
  "value": "smtp.gmail.com",
  "type": "string",
  "category": "email"
}
```

**Map Configuration:**
```json
{
  "key": "default_map_center",
  "value": "{\"lat\": 44.123, \"lng\": -123.456}",
  "type": "json",
  "category": "maps"
}
```

**Security Configuration:**
```json
{
  "key": "max_login_attempts",
  "value": "5",
  "type": "number",
  "category": "security"
}
```

## Security Considerations

### Access Control

**Role-Based Access:**
- Only admin and developer roles can access admin panel
- All admin routes protected by authentication middleware
- Role checked on every request
- Session validation on each page load

**Session Security:**
- JWT tokens with expiration
- Refresh token rotation
- Session revocation capability
- Multiple device tracking

### Data Protection

**Sensitive Information:**
- User passwords never displayed
- PII access logged
- Financial data restricted
- Audit trail for all changes

**Data Validation:**
- Input sanitization on all forms
- Type checking for settings
- SQL injection prevention
- XSS protection in content

### Audit Trail

**Logged Actions:**
- All admin actions logged
- User modifications tracked
- Setting changes recorded
- Content updates versioned

**Log Retention:**
- Security logs retained indefinitely
- Audit logs kept per compliance requirements
- Regular log backup and archival
- Log analysis for pattern detection

### API Security

**Rate Limiting:**
- Prevents brute force attacks
- Limits per IP and per user
- Gradual backoff on violations

**Authentication:**
- Bearer token in Authorization header
- Token expiration enforcement
- Refresh token security
- Logout token revocation

### Incident Response

**Procedures:**
1. Detect security event
2. Create incident in system
3. Assess severity
4. Implement containment
5. Investigate root cause
6. Document resolution
7. Update security measures
8. Communication as needed

### Compliance

**GDPR Considerations:**
- User data access controls
- Data export capability (future)
- Data deletion workflow (future)
- Privacy by design

**Audit Requirements:**
- Complete action logging
- Retention policy compliance
- Export capability for audits
- Immutable audit trail

---

## Appendix

### Keyboard Shortcuts

(Future enhancement)

### API Error Codes

- `401`: Unauthorized - Invalid or missing JWT token
- `403`: Forbidden - Insufficient permissions
- `404`: Not Found - Resource does not exist
- `422`: Unprocessable Entity - Validation error
- `500`: Internal Server Error - Server-side error

### Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Mobile Responsiveness

All admin pages are responsive and work on:
- Desktop (1920px+)
- Laptop (1024px+)
- Tablet (768px+)
- Mobile (320px+)

### Performance Considerations

- Pagination for large datasets (50 items per page)
- Lazy loading of charts
- Efficient database queries
- Redis caching for frequently accessed data
- Optimized API responses

### Future Enhancements

- Bulk operations for content and users
- Advanced filtering and search
- Export to Excel/PDF
- Scheduled reports via email
- Real-time notifications
- Dashboard customization
- Mobile admin app
- AI-powered insights
- Natural language queries
- Multi-language support

---

**Last Updated**: December 3, 2024
**Version**: 1.0.0
**Maintainer**: OCF Development Team
