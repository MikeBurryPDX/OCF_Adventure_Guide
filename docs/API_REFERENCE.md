# OCF Adventure Guide - Admin API Reference

## Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Settings API](#settings-api)
- [Reports API](#reports-api)
- [Content API](#content-api)
- [Vendors API](#vendors-api)
- [Security API](#security-api)

## Overview

This document provides a complete reference for all administrative API endpoints in the OCF Adventure Guide system. All admin endpoints require authentication and appropriate role permissions.

**Base URL**: `http://localhost:4000/api`

**Authentication**: Bearer token in Authorization header

**Required Roles**: `admin` or `developer`

## Authentication

All admin API requests must include a valid JWT token in the Authorization header.

### Request Headers

```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Obtaining Authentication Token

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@ocf.test",
  "password": "Test123!"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGc...token",
    "refresh_token": "eyJhbGc...refresh",
    "user": {
      "id": "uuid",
      "email": "admin@ocf.test",
      "role": "admin"
    }
  }
}
```

## Response Format

All API responses follow a consistent format:

### Success Response

```json
{
  "success": true,
  "data": <response_data>
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

### Paginated Response

```json
{
  "success": true,
  "data": {
    "items": [...],
    "total": 100,
    "limit": 50,
    "offset": 0
  }
}
```

## Error Handling

### HTTP Status Codes

- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `204 No Content`: Successful deletion
- `400 Bad Request`: Invalid request parameters
- `401 Unauthorized`: Missing or invalid authentication
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `422 Unprocessable Entity`: Validation error
- `500 Internal Server Error`: Server error

### Common Error Codes

- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Input validation failed
- `DUPLICATE_KEY`: Unique constraint violation
- `INTERNAL_ERROR`: Server-side error

---

## Settings API

Manage system settings, team categories, and feature flags.

### Team Categories

#### List All Team Categories

```http
GET /api/admin/settings/categories
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Operations",
      "description": "Operational teams",
      "icon": "build",
      "color": "#1976d2",
      "display_order": 0,
      "is_active": true,
      "created_at": "2024-12-01T00:00:00Z",
      "updated_at": "2024-12-01T00:00:00Z"
    }
  ]
}
```

#### Get Single Team Category

```http
GET /api/admin/settings/categories/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Operations",
    "description": "Operational teams",
    "icon": "build",
    "color": "#1976d2",
    "display_order": 0,
    "is_active": true,
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

#### Create Team Category

```http
POST /api/admin/settings/categories
Content-Type: application/json

{
  "name": "Entertainment",
  "description": "Entertainment and performance teams",
  "icon": "music_note",
  "color": "#9c27b0",
  "display_order": 1,
  "is_active": true
}
```

**Response**: `201 Created` with created category data

#### Update Team Category

```http
PUT /api/admin/settings/categories/:id
Content-Type: application/json

{
  "name": "Entertainment",
  "description": "Updated description",
  "icon": "music_note",
  "color": "#9c27b0",
  "display_order": 1,
  "is_active": true
}
```

**Response**: `200 OK` with updated category data

#### Delete Team Category

```http
DELETE /api/admin/settings/categories/:id
```

**Response**: `204 No Content`

### System Settings

#### List All System Settings

```http
GET /api/admin/settings/system
GET /api/admin/settings/system?category=email
```

**Query Parameters**:
- `category` (optional): Filter by category (general, email, security, features, notifications, maps, storage)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "key": "max_upload_size",
      "value": "10485760",
      "type": "number",
      "description": "Maximum file upload size in bytes",
      "category": "storage",
      "is_public": false,
      "is_editable": true,
      "created_at": "2024-12-01T00:00:00Z",
      "updated_at": "2024-12-01T00:00:00Z"
    }
  ]
}
```

#### Get Single System Setting

```http
GET /api/admin/settings/system/:key
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "key": "max_upload_size",
    "value": "10485760",
    "type": "number",
    "description": "Maximum file upload size in bytes",
    "category": "storage",
    "is_public": false,
    "is_editable": true,
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

#### Get System Setting Value

```http
GET /api/admin/settings/system/:key/value
```

**Response**:
```json
{
  "success": true,
  "data": 10485760
}
```

#### Create System Setting

```http
POST /api/admin/settings/system
Content-Type: application/json

{
  "key": "smtp_host",
  "value": "smtp.gmail.com",
  "type": "string",
  "description": "SMTP server hostname",
  "category": "email",
  "is_public": false,
  "is_editable": true
}
```

**Response**: `201 Created` with created setting data

#### Update System Setting

```http
PUT /api/admin/settings/system/:key
Content-Type: application/json

{
  "value": "smtp.updated.com",
  "description": "Updated SMTP server hostname",
  "category": "email",
  "is_public": false,
  "is_editable": true
}
```

**Response**: `200 OK` with updated setting data

#### Delete System Setting

```http
DELETE /api/admin/settings/system/:key
```

**Response**: `204 No Content`

### Feature Flags

#### List All Feature Flags

```http
GET /api/admin/settings/features
GET /api/admin/settings/features?is_enabled=true
GET /api/admin/settings/features?environment=production
```

**Query Parameters**:
- `is_enabled` (optional): Filter by enabled status (true/false)
- `environment` (optional): Filter by environment (all, development, staging, production)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "New Map Layer",
      "key": "new_map_layer",
      "description": "Enable new satellite map layer",
      "is_enabled": true,
      "rollout_strategy": "percentage",
      "rollout_config": {
        "percentage": 50
      },
      "environment": "production",
      "start_date": null,
      "end_date": null,
      "created_at": "2024-12-01T00:00:00Z",
      "updated_at": "2024-12-01T00:00:00Z"
    }
  ]
}
```

#### Get Single Feature Flag

```http
GET /api/admin/settings/features/:key
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "New Map Layer",
    "key": "new_map_layer",
    "description": "Enable new satellite map layer",
    "is_enabled": true,
    "rollout_strategy": "percentage",
    "rollout_config": {
      "percentage": 50
    },
    "environment": "production",
    "start_date": null,
    "end_date": null,
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

#### Check If Feature Is Enabled

```http
GET /api/admin/settings/features/:key/check
```

**Response**:
```json
{
  "success": true,
  "data": {
    "enabled": true
  }
}
```

#### Create Feature Flag

```http
POST /api/admin/settings/features
Content-Type: application/json

{
  "name": "New Dashboard Widget",
  "key": "new_dashboard_widget",
  "description": "Enable new analytics widget on dashboard",
  "is_enabled": false,
  "rollout_strategy": "beta",
  "rollout_config": {
    "team_ids": ["uuid1", "uuid2"]
  },
  "environment": "staging"
}
```

**Response**: `201 Created` with created flag data

#### Update Feature Flag

```http
PUT /api/admin/settings/features/:key
Content-Type: application/json

{
  "name": "New Dashboard Widget",
  "description": "Updated description",
  "is_enabled": true,
  "rollout_strategy": "all",
  "environment": "production"
}
```

**Response**: `200 OK` with updated flag data

#### Toggle Feature Flag

```http
POST /api/admin/settings/features/:key/toggle
```

**Response**: `200 OK` with updated flag data (is_enabled toggled)

#### Delete Feature Flag

```http
DELETE /api/admin/settings/features/:key
```

**Response**: `204 No Content`

---

## Reports API

Access analytics and reporting data.

### Dashboard Summary

```http
GET /api/admin/reports/dashboard
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_users": 150,
    "total_teams": 25,
    "total_vendors": 80,
    "active_sessions": 42
  }
}
```

### User Analytics

#### User Statistics

```http
GET /api/admin/reports/users/stats
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_users": 150,
    "users_by_role": {
      "guest": 20,
      "visitor": 80,
      "staff": 30,
      "admin": 5,
      "developer": 2
    },
    "users_by_staff_type": {
      "staff": 15,
      "vendor": 10,
      "entertainer": 5
    }
  }
}
```

#### User Growth

```http
GET /api/admin/reports/users/growth
GET /api/admin/reports/users/growth?start_date=2024-01-01&end_date=2024-12-31
```

**Query Parameters**:
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "date": "2024-01-01",
      "new_users": 5,
      "total_users": 105
    },
    {
      "date": "2024-01-02",
      "new_users": 3,
      "total_users": 108
    }
  ]
}
```

#### User Activity

```http
GET /api/admin/reports/users/activity
GET /api/admin/reports/users/activity?start_date=2024-01-01&end_date=2024-12-31
```

**Query Parameters**:
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "date": "2024-01-01",
      "logins": 45,
      "active_users": 38
    },
    {
      "date": "2024-01-02",
      "logins": 52,
      "active_users": 41
    }
  ]
}
```

### Team and Crew Analytics

#### Team Statistics

```http
GET /api/admin/reports/teams/stats
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_teams": 25,
    "active_teams": 22,
    "recruiting_teams": 10,
    "average_team_size": 8.5,
    "teams_by_type": {
      "staff": 15,
      "vendor": 7,
      "entertainer": 3
    },
    "teams_by_category": {
      "operations": 10,
      "entertainment": 8,
      "vendors": 7
    }
  }
}
```

#### Crew Statistics

```http
GET /api/admin/reports/crews/stats
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_crews": 60,
    "active_crews": 55,
    "total_crew_members": 480,
    "average_crew_size": 8.0,
    "crews_by_season": {
      "2023": 58,
      "2024": 60
    }
  }
}
```

#### Team Membership Report

```http
GET /api/admin/reports/teams/membership
GET /api/admin/reports/teams/membership?team_id=uuid
```

**Query Parameters**:
- `team_id` (optional): Filter by specific team

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "team_id": "uuid",
      "team_name": "Security",
      "total_members": 45,
      "crew_count": 3,
      "active_members": 42
    }
  ]
}
```

### Vendor Analytics

#### Vendor Statistics

```http
GET /api/admin/reports/vendors/stats
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_vendors": 80,
    "active_vendors": 75,
    "pending_applications": 5,
    "approved_applications": 78,
    "rejected_applications": 12,
    "total_booths": 68,
    "vendors_with_booths": 65,
    "total_products": 450
  }
}
```

### Activity Analytics

#### Activity Statistics

```http
GET /api/admin/reports/activity/stats
GET /api/admin/reports/activity/stats?start_date=2024-01-01&end_date=2024-12-31
```

**Query Parameters**:
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)

**Response**:
```json
{
  "success": true,
  "data": {
    "total_logins": 1250,
    "average_session_duration": "25.5 minutes",
    "page_views": 15000,
    "api_calls": 50000
  }
}
```

---

## Content API

Manage announcements, FAQs, pages, and points of interest.

### Content Items

#### List All Content Items

```http
GET /api/admin/content/items
GET /api/admin/content/items?type=announcement&status=published
```

**Query Parameters**:
- `type` (optional): Filter by type (announcement, faq, page)
- `status` (optional): Filter by status (draft, published, archived)
- `category` (optional): Filter by category
- `limit` (optional): Number of items per page (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "type": "announcement",
        "title": "Fair Opening Announcement",
        "slug": "fair-opening-2024",
        "content": "The fair opens on July 12th...",
        "excerpt": "Brief preview text",
        "status": "published",
        "category": "general",
        "target_roles": ["visitor", "staff"],
        "created_at": "2024-12-01T00:00:00Z",
        "updated_at": "2024-12-01T00:00:00Z",
        "published_at": "2024-12-01T12:00:00Z"
      }
    ],
    "total": 50
  }
}
```

#### Get Single Content Item

```http
GET /api/admin/content/items/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "type": "announcement",
    "title": "Fair Opening Announcement",
    "slug": "fair-opening-2024",
    "content": "The fair opens on July 12th...",
    "excerpt": "Brief preview text",
    "status": "published",
    "category": "general",
    "target_roles": ["visitor", "staff"],
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z",
    "published_at": "2024-12-01T12:00:00Z"
  }
}
```

#### Get Content Item By Slug

```http
GET /api/admin/content/items/slug/:slug
```

**Response**: Same as Get Single Content Item

#### Create Content Item

```http
POST /api/admin/content/items
Content-Type: application/json

{
  "type": "announcement",
  "title": "New Fair Update",
  "slug": "new-fair-update",
  "content": "Full announcement text...",
  "excerpt": "Brief preview",
  "status": "draft",
  "category": "updates",
  "target_roles": ["visitor", "staff"]
}
```

**Response**: `201 Created` with created item data

#### Update Content Item

```http
PUT /api/admin/content/items/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content...",
  "status": "published",
  "category": "updates"
}
```

**Response**: `200 OK` with updated item data

#### Publish Content Item

```http
POST /api/admin/content/items/:id/publish
```

**Response**: `200 OK` with updated item (status changed to "published")

#### Unpublish Content Item

```http
POST /api/admin/content/items/:id/unpublish
```

**Response**: `200 OK` with updated item (status changed to "draft")

#### Delete Content Item

```http
DELETE /api/admin/content/items/:id
```

**Response**: `204 No Content`

### Announcements

#### List All Announcements

```http
GET /api/admin/content/announcements
GET /api/admin/content/announcements?status=published
```

**Query Parameters**:
- `status` (optional): Filter by status
- `target_roles` (optional): Filter by target roles (array)

**Response**: Same format as List All Content Items (filtered to type=announcement)

#### Get Active Announcements

```http
GET /api/admin/content/announcements/active
```

**Response**: List of published announcements

### FAQs

#### List All FAQs

```http
GET /api/admin/content/faqs
GET /api/admin/content/faqs?category=general
```

**Query Parameters**:
- `category` (optional): Filter by category

**Response**: Same format as List All Content Items (filtered to type=faq)

#### Get FAQs By Category

```http
GET /api/admin/content/faqs/category/:category
```

**Response**: List of FAQs in specified category

### Pages

#### List All Pages

```http
GET /api/admin/content/pages
```

**Response**: Same format as List All Content Items (filtered to type=page)

### Points of Interest (POIs)

#### List All POIs

```http
GET /api/admin/content/pois
GET /api/admin/content/pois?category=restroom&is_active=true
```

**Query Parameters**:
- `category` (optional): Filter by category
- `is_active` (optional): Filter by active status (true/false)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Main Restroom Building",
      "category": "restroom",
      "description": "Large restroom facility near main stage",
      "location": {
        "type": "Point",
        "coordinates": [-123.456789, 44.123456]
      },
      "is_active": true,
      "created_at": "2024-12-01T00:00:00Z",
      "updated_at": "2024-12-01T00:00:00Z"
    }
  ]
}
```

#### Get Single POI

```http
GET /api/admin/content/pois/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Main Restroom Building",
    "category": "restroom",
    "description": "Large restroom facility near main stage",
    "location": {
      "type": "Point",
      "coordinates": [-123.456789, 44.123456]
    },
    "is_active": true,
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

#### Get POIs By Category

```http
GET /api/admin/content/pois/category/:category
```

**Response**: List of POIs in specified category

#### Create POI

```http
POST /api/admin/content/pois
Content-Type: application/json

{
  "name": "Water Station Alpha",
  "category": "water",
  "description": "Main water refill station",
  "location": {
    "type": "Point",
    "coordinates": [-123.456789, 44.123456]
  },
  "is_active": true
}
```

**Response**: `201 Created` with created POI data

#### Update POI

```http
PUT /api/admin/content/pois/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description",
  "is_active": false
}
```

**Response**: `200 OK` with updated POI data

#### Delete POI

```http
DELETE /api/admin/content/pois/:id
```

**Response**: `204 No Content`

### Content Statistics

```http
GET /api/admin/content/statistics
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_items": 85,
    "published_items": 60,
    "draft_items": 20,
    "archived_items": 5,
    "active_pois": 45,
    "items_by_type": {
      "announcement": 25,
      "faq": 30,
      "page": 10
    }
  }
}
```

---

## Vendors API

Manage vendor applications, profiles, and booth assignments.

### Vendor Applications

#### List All Vendor Applications

```http
GET /api/admin/vendors/applications
GET /api/admin/vendors/applications?status=pending&limit=50&offset=0
```

**Query Parameters**:
- `status` (optional): Filter by status (pending, approved, rejected, revision_requested)
- `business_type` (optional): Filter by business type
- `limit` (optional): Number of items per page (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "applications": [
      {
        "id": "uuid",
        "business_name": "Artisan Crafts LLC",
        "business_type": "artisan",
        "email": "contact@artisancrafts.com",
        "phone": "555-1234",
        "website": "https://artisancrafts.com",
        "description": "Handmade jewelry and pottery",
        "status": "pending",
        "review_notes": null,
        "reviewer_id": null,
        "reviewed_at": null,
        "created_at": "2024-12-01T00:00:00Z",
        "updated_at": "2024-12-01T00:00:00Z"
      }
    ],
    "total": 15
  }
}
```

#### Get Single Vendor Application

```http
GET /api/admin/vendors/applications/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "business_name": "Artisan Crafts LLC",
    "business_type": "artisan",
    "email": "contact@artisancrafts.com",
    "phone": "555-1234",
    "website": "https://artisancrafts.com",
    "description": "Handmade jewelry and pottery",
    "status": "pending",
    "review_notes": null,
    "reviewer_id": null,
    "reviewed_at": null,
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

#### Create Vendor Application

```http
POST /api/admin/vendors/applications
Content-Type: application/json

{
  "business_name": "New Vendor",
  "business_type": "food",
  "email": "vendor@example.com",
  "phone": "555-5678",
  "website": "https://example.com",
  "description": "Food truck serving tacos"
}
```

**Response**: `201 Created` with created application data

#### Update Vendor Application

```http
PUT /api/admin/vendors/applications/:id
Content-Type: application/json

{
  "business_name": "Updated Name",
  "description": "Updated description"
}
```

**Response**: `200 OK` with updated application data

#### Review Vendor Application

```http
POST /api/admin/vendors/applications/:id/review
Content-Type: application/json

{
  "status": "approved",
  "review_notes": "Great fit for the fair"
}
```

**Status Options**:
- `approved`: Application approved
- `rejected`: Application rejected
- `revision_requested`: Revisions needed

**Response**: `200 OK` with updated application data

#### Delete Vendor Application

```http
DELETE /api/admin/vendors/applications/:id
```

**Response**: `204 No Content`

### Vendor Profiles

#### List All Vendor Profiles

```http
GET /api/admin/vendors/profiles
GET /api/admin/vendors/profiles?business_type=food&is_active=true&limit=50&offset=0
```

**Query Parameters**:
- `business_type` (optional): Filter by business type
- `is_active` (optional): Filter by active status (true/false)
- `limit` (optional): Number of items per page (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "uuid",
        "business_name": "Joe's Coffee",
        "business_type": "food",
        "email": "joe@coffee.com",
        "phone": "555-9999",
        "website": "https://joescoffee.com",
        "description": "Premium coffee and pastries",
        "is_active": true,
        "created_at": "2024-12-01T00:00:00Z",
        "updated_at": "2024-12-01T00:00:00Z"
      }
    ],
    "total": 80
  }
}
```

#### Get Single Vendor Profile

```http
GET /api/admin/vendors/profiles/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "business_name": "Joe's Coffee",
    "business_type": "food",
    "email": "joe@coffee.com",
    "phone": "555-9999",
    "website": "https://joescoffee.com",
    "description": "Premium coffee and pastries",
    "is_active": true,
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

#### Update Vendor Profile

```http
PUT /api/admin/vendors/profiles/:id
Content-Type: application/json

{
  "business_name": "Updated Name",
  "description": "Updated description",
  "is_active": false
}
```

**Response**: `200 OK` with updated profile data

#### Delete Vendor Profile

```http
DELETE /api/admin/vendors/profiles/:id
```

**Response**: `204 No Content`

### Booth Management

#### Assign Booth to Vendor

```http
POST /api/admin/vendors/booths/assign
Content-Type: application/json

{
  "vendor_id": "uuid",
  "booth_number": "A-123",
  "location": {
    "type": "Point",
    "coordinates": [-123.456789, 44.123456]
  },
  "season": 2024
}
```

**Response**: `201 Created` with booth assignment data

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "vendor_id": "uuid",
    "booth_number": "A-123",
    "location": {
      "type": "Point",
      "coordinates": [-123.456789, 44.123456]
    },
    "season": 2024,
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z"
  }
}
```

#### Remove Booth Assignment

```http
DELETE /api/admin/vendors/booths/:id
```

**Response**: `204 No Content`

#### Get Vendor Booths

```http
GET /api/admin/vendors/booths/vendor/:vendor_id
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "vendor_id": "uuid",
      "booth_number": "A-123",
      "location": {
        "type": "Point",
        "coordinates": [-123.456789, 44.123456]
      },
      "season": 2024,
      "created_at": "2024-12-01T00:00:00Z",
      "updated_at": "2024-12-01T00:00:00Z"
    }
  ]
}
```

### Vendor Products

#### Get Vendor Products

```http
GET /api/admin/vendors/products/:vendor_id
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "vendor_id": "uuid",
      "name": "Handmade Necklace",
      "description": "Sterling silver necklace",
      "price": 45.00,
      "created_at": "2024-12-01T00:00:00Z",
      "updated_at": "2024-12-01T00:00:00Z"
    }
  ]
}
```

#### Update Vendor Products

```http
PUT /api/admin/vendors/products/:vendor_id
Content-Type: application/json

{
  "products": [
    {
      "name": "New Product",
      "description": "Product description",
      "price": 25.00
    }
  ]
}
```

**Response**: `200 OK` with updated products

### Vendor Statistics

```http
GET /api/admin/vendors/statistics
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_vendors": 80,
    "active_vendors": 75,
    "pending_applications": 5,
    "approved_applications": 78,
    "rejected_applications": 12,
    "total_booths": 68,
    "vendors_with_booths": 65,
    "total_products": 450
  }
}
```

---

## Security API

Manage security logs, incidents, and user sessions.

### Security Logs

#### List Security Logs

```http
GET /api/admin/security/logs
GET /api/admin/security/logs?severity=error&event_type=login_failed&limit=50&offset=0
```

**Query Parameters**:
- `user_id` (optional): Filter by user ID
- `event_type` (optional): Filter by event type
- `severity` (optional): Filter by severity (info, warning, error, critical)
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)
- `limit` (optional): Number of items per page (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "uuid",
        "event_type": "login_failed",
        "severity": "warning",
        "description": "Failed login attempt for user@example.com",
        "ip_address": "192.168.1.100",
        "user_id": "uuid",
        "metadata": {
          "email": "user@example.com",
          "reason": "invalid_password"
        },
        "created_at": "2024-12-01T00:00:00Z"
      }
    ],
    "total": 250
  }
}
```

#### Get Single Security Log

```http
GET /api/admin/security/logs/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "event_type": "login_failed",
    "severity": "warning",
    "description": "Failed login attempt for user@example.com",
    "ip_address": "192.168.1.100",
    "user_id": "uuid",
    "metadata": {
      "email": "user@example.com",
      "reason": "invalid_password"
    },
    "created_at": "2024-12-01T00:00:00Z"
  }
}
```

#### Get User Security History

```http
GET /api/admin/security/logs/user/:user_id
GET /api/admin/security/logs/user/:user_id?start_date=2024-01-01&end_date=2024-12-31&limit=100
```

**Query Parameters**:
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)
- `limit` (optional): Number of items (default: 100)

**Response**: Same as List Security Logs

#### Get Suspicious IPs

```http
GET /api/admin/security/suspicious-ips
GET /api/admin/security/suspicious-ips?threshold=5
```

**Query Parameters**:
- `threshold` (optional): Minimum failed attempts to be considered suspicious (default: 5)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "ip_address": "192.168.1.100",
      "failed_attempts": 10,
      "last_attempt": "2024-12-01T00:00:00Z"
    }
  ]
}
```

### Security Incidents

#### List Security Incidents

```http
GET /api/admin/security/incidents
GET /api/admin/security/incidents?status=open&severity=high&limit=50&offset=0
```

**Query Parameters**:
- `status` (optional): Filter by status (open, investigating, resolved, closed)
- `severity` (optional): Filter by severity (low, medium, high, critical)
- `assigned_to` (optional): Filter by assigned user ID
- `limit` (optional): Number of items per page (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "incidents": [
      {
        "id": "uuid",
        "title": "Suspicious Login Activity",
        "description": "Multiple failed login attempts from same IP",
        "severity": "high",
        "category": "authentication",
        "status": "investigating",
        "affected_user_id": "uuid",
        "assigned_to": "admin_uuid",
        "resolution_notes": null,
        "created_at": "2024-12-01T00:00:00Z",
        "updated_at": "2024-12-01T00:00:00Z",
        "resolved_at": null
      }
    ],
    "total": 15
  }
}
```

#### Get Single Security Incident

```http
GET /api/admin/security/incidents/:id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Suspicious Login Activity",
    "description": "Multiple failed login attempts from same IP",
    "severity": "high",
    "category": "authentication",
    "status": "investigating",
    "affected_user_id": "uuid",
    "assigned_to": "admin_uuid",
    "resolution_notes": null,
    "created_at": "2024-12-01T00:00:00Z",
    "updated_at": "2024-12-01T00:00:00Z",
    "resolved_at": null
  }
}
```

#### Create Security Incident

```http
POST /api/admin/security/incidents
Content-Type: application/json

{
  "title": "Unauthorized Access Attempt",
  "description": "User attempted to access admin panel without proper role",
  "severity": "medium",
  "category": "authorization",
  "affected_user_id": "uuid"
}
```

**Response**: `201 Created` with created incident data

#### Update Security Incident

```http
PUT /api/admin/security/incidents/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated description",
  "severity": "high",
  "status": "investigating",
  "assigned_to": "admin_uuid"
}
```

**Response**: `200 OK` with updated incident data

#### Assign Security Incident

```http
POST /api/admin/security/incidents/:id/assign
Content-Type: application/json

{
  "user_id": "admin_uuid"
}
```

**Response**: `200 OK` with updated incident data

#### Resolve Security Incident

```http
POST /api/admin/security/incidents/:id/resolve
Content-Type: application/json

{
  "resolution_notes": "Issue resolved by blocking IP address"
}
```

**Response**: `200 OK` with updated incident data (status changed to "resolved")

#### Delete Security Incident

```http
DELETE /api/admin/security/incidents/:id
```

**Response**: `204 No Content`

### Active Sessions

#### List Active Sessions

```http
GET /api/admin/security/sessions
GET /api/admin/security/sessions?user_id=uuid&limit=50&offset=0
```

**Query Parameters**:
- `user_id` (optional): Filter by user ID
- `limit` (optional): Number of items per page (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "id": "uuid",
        "user_id": "uuid",
        "user_email": "user@example.com",
        "user_role": "visitor",
        "ip_address": "192.168.1.100",
        "last_activity": "2024-12-01T00:00:00Z",
        "expires_at": "2024-12-01T01:00:00Z",
        "created_at": "2024-12-01T00:00:00Z"
      }
    ],
    "total": 42
  }
}
```

#### Revoke Session

```http
DELETE /api/admin/security/sessions/:id
```

**Response**: `204 No Content`

#### Revoke All User Sessions

```http
DELETE /api/admin/security/sessions/user/:user_id
```

**Response**: `204 No Content`

### Account Security Actions

#### Lock User Account

```http
POST /api/admin/security/accounts/:user_id/lock
Content-Type: application/json

{
  "reason": "Suspicious activity detected"
}
```

**Response**: `200 OK`

```json
{
  "success": true,
  "message": "Account locked successfully"
}
```

#### Unlock User Account

```http
POST /api/admin/security/accounts/:user_id/unlock
```

**Response**: `200 OK`

```json
{
  "success": true,
  "message": "Account unlocked successfully"
}
```

#### Reset User Password

```http
POST /api/admin/security/accounts/:user_id/reset-password
```

**Response**: `200 OK`

```json
{
  "success": true,
  "data": {
    "temporary_password": "Temp123!ABC"
  }
}
```

**Note**: The temporary password should be securely communicated to the user. User will be forced to change password on next login.

### Security Statistics

```http
GET /api/admin/security/stats
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_logs": 5000,
    "failed_login_attempts_24h": 25,
    "active_incidents": 3,
    "suspicious_ips_count": 5,
    "active_sessions": 42
  }
}
```

---

## Rate Limiting

All admin API endpoints are subject to rate limiting to prevent abuse:

- **Rate Limit**: 100 requests per minute per IP address
- **Headers**:
  - `X-RateLimit-Limit`: Total requests allowed
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time when limit resets (Unix timestamp)

**Response when rate limit exceeded**:
```http
HTTP/1.1 429 Too Many Requests
Content-Type: application/json

{
  "success": false,
  "error": {
    "message": "Rate limit exceeded",
    "code": "RATE_LIMIT_EXCEEDED",
    "retry_after": 60
  }
}
```

---

## Changelog

### Version 1.0.0 (December 3, 2024)

**Initial Release**:
- Settings API (Team Categories, System Settings, Feature Flags)
- Reports API (Dashboard, User Analytics, Team/Crew Stats, Vendor Analytics)
- Content API (Announcements, FAQs, Pages, POIs)
- Vendors API (Applications, Profiles, Booth Management)
- Security API (Logs, Incidents, Sessions, Account Actions)

---

**Last Updated**: December 3, 2024
**Version**: 1.0.0
**Maintainer**: OCF Development Team
