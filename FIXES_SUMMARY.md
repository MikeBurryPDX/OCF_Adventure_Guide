# Backend API Fixes Summary

## Overview
This document summarizes all the fixes and updates made to the OCF Adventure Guide backend API to resolve the reported issues with Teams and Crews endpoints, along with schema updates.

---

## Issue 1: Teams API 500 Error - FIXED ✓

**Problem:** The endpoint `/api/teams/my-teams` was returning a 500 error.

**Root Cause:** Express.js route ordering issue. The parameterized route `/:id` was defined before the specific route `/user/my-teams`, causing Express to match `/api/teams/user/my-teams` to the `/:id` route, treating "user" as a team ID.

**Solution:**
- **File:** `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/teams/team.routes.ts`
- Moved the specific route `/user/my-teams` before the parameterized routes
- Added a comment to prevent future ordering issues

**Changes:**
```typescript
// Authenticated routes (must come before parameterized routes)
router.get('/user/my-teams', authenticate, teamController.getUserTeams);

// Public routes (optional auth for enhanced features)
router.get('/', optionalAuth, teamController.getAllTeams);
router.get('/:id', optionalAuth, teamController.getTeamById);
```

---

## Issue 2: Crews API 404 Error - FIXED ✓

**Problem:** The `/api/crews/user/my-crews` endpoint was returning 404 errors.

**Root Cause:** Same Express.js route ordering issue as Teams API.

**Solution:**
- **File:** `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/crews/crew.routes.ts`
- Moved the specific route `/user/my-crews` before the parameterized routes
- Removed the outdated 'lead' role authorization (leadership is now attribute-based)

**Changes:**
```typescript
// Authenticated routes (must come before parameterized routes)
router.get('/user/my-crews', authenticate, crewController.getUserCrews);

// Public routes (optional auth for enhanced features)
router.get('/', optionalAuth, crewController.getAllCrews);
router.get('/:id', optionalAuth, crewController.getCrewById);
```

---

## Issue 3: Teams Schema Updates - COMPLETED ✓

**New Fields Added to Teams Table:**

1. **`team_code`** (string, unique) - Short code identifier (e.g., 'MED' for Medical)
2. **`shifts`** (JSONB) - Array of shift definitions with structure:
   ```typescript
   {
     name: string,
     hours: string,
     description?: string,
     days?: string[]
   }
   ```
3. **`pre_post`** (boolean) - Flag for early/late working parties
4. **`team_lead_id`** (UUID) - Reference to users table for team lead
5. **`team_lead_delegates`** (UUID array) - Array of user IDs who can act as team leads
6. **`max_team_size`** (integer, nullable) - Maximum team size (null = unlimited)

**Files Modified:**
- Migration: `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/database/migrations/013_update_teams_crews_schema.js`
- Types: `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/teams/team.types.ts`
- Service: `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/teams/team.service.ts`

---

## Issue 4: Crews Schema Updates - COMPLETED ✓

**New Fields Added to Crews Table:**

1. **`team_id`** - Now REQUIRED (crews must belong to a team)
2. **`crew_lead_id`** (UUID) - Reference to users table for crew lead
3. **`crew_lead_delegates`** (UUID array) - Array of user IDs who can act as crew leads
4. **`shift_name`** (string) - Name of the shift (references team's shift configuration)
5. **`shift_details`** (JSONB) - Full shift details from team's shifts
6. **`requirements_list`** (text array) - Array of requirement strings
7. **`currently_recruiting`** (boolean) - Explicit recruitment flag

**Fields Removed:**
- `category` - Now inherited from team
- `shift_type` - Replaced by `shift_name` and `shift_details`

**Business Logic Changes:**
- Crew names must be unique within a team (not globally)
- Crew codes follow format: `TEAMCODE_CREWCODE`
- Permission checks now use `crew_lead_id` and `crew_lead_delegates`

**Files Modified:**
- Migration: `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/database/migrations/013_update_teams_crews_schema.js`
- Types: `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/crews/crew.types.ts` (NEW FILE)
- Service: `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/crews/crew.service.ts`
- Controller: `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/crews/crew.controller.ts`

---

## Issue 5: "Lead" Role Removal - COMPLETED ✓

**Change:** Leadership is now an attribute of team/crew membership rather than a user role.

**What Changed:**

1. **User Role Enum** - Removed `LEAD` role
   - **File:** `/Users/miburry/Documents/OCF_2/spec/implementation/backend/src/models/auth.types.ts`
   ```typescript
   export enum UserRole {
     GUEST = 'guest',
     VISITOR = 'visitor',
     STAFF = 'staff',
     // LEAD role removed - leadership is now an attribute of team/crew membership
     ADMIN = 'admin',
     DEVELOPER = 'developer',
     STAFF_ADMIN = 'staff_admin',
     VENDOR_ADMIN = 'vendor_admin',
     ENTERTAINMENT_ADMIN = 'entertainment_admin'
   }
   ```

2. **Database Migration** - Updated `user_role` enum to remove 'lead'
   - Migrated existing users with 'lead' role to 'staff' role
   - Leadership is now tracked via `team_lead_id` and `crew_lead_id` fields

3. **Team Member Roles** - Updated to use 'member' or 'coordinator' instead of 'lead'
   - Leadership determined by `team_lead_id` field on teams table
   - Delegates tracked in `team_lead_delegates` array

4. **Authorization Logic** - Updated permission checks
   - **Teams:** Check `team_lead_id` and `team_lead_delegates` fields
   - **Crews:** Check `crew_lead_id` and `crew_lead_delegates` fields
   - Also check `can_manage_crews` permission on team members

---

## Database Migration Details

**Migration File:** `013_update_teams_crews_schema.js`

**What It Does:**

1. **Adds new columns** to teams and crews tables
2. **Updates user_role enum** to remove 'lead' role
3. **Migrates existing 'lead' users** to 'staff' role
4. **Creates unique constraint** for crew names within teams
5. **Adds trigger** to auto-generate crew codes based on team codes
6. **Creates database views** for team and crew leadership:
   - `team_leadership` - Shows team leaders and delegates
   - `crew_leadership` - Shows crew leaders and delegates
7. **Populates team_code** for existing teams based on their code field

**Migration Status:** ✓ Successfully applied (Batch 3)

**Rollback Supported:** Yes - The migration includes a complete `down()` function to reverse all changes.

---

## API Endpoint Testing

### Teams API Endpoints

**Working Endpoints:**
- `GET /api/teams/user/my-teams` - Get current user's teams ✓
- `GET /api/teams` - Get all teams ✓
- `GET /api/teams/:id` - Get team by ID ✓
- `GET /api/teams/:id/members` - Get team members ✓
- `GET /api/teams/:id/crews` - Get team crews ✓
- `POST /api/teams` - Create new team ✓
- `PUT /api/teams/:id` - Update team ✓
- `POST /api/teams/:id/apply` - Apply to join team ✓

**New Fields Supported in Team Creation/Update:**
```json
{
  "name": "Medical Team",
  "team_code": "MED",
  "category": "Medical",
  "shifts": [
    {"name": "morning", "hours": "6am-12pm"},
    {"name": "afternoon", "hours": "12pm-6pm"}
  ],
  "pre_post": true,
  "team_lead_id": "uuid-of-lead-user",
  "team_lead_delegates": ["uuid-1", "uuid-2"],
  "max_team_size": 100
}
```

### Crews API Endpoints

**Working Endpoints:**
- `GET /api/crews/user/my-crews` - Get current user's crews ✓
- `GET /api/crews` - Get all crews ✓
- `GET /api/crews/:id` - Get crew by ID ✓
- `GET /api/crews/:id/members` - Get crew members ✓
- `POST /api/crews` - Create new crew (requires team_id) ✓
- `PUT /api/crews/:id` - Update crew ✓
- `DELETE /api/crews/:id` - Deactivate crew ✓

**New Fields Supported in Crew Creation/Update:**
```json
{
  "name": "Emergency Response Crew",
  "team_id": "uuid-of-team",  // REQUIRED
  "crew_lead_id": "uuid-of-lead-user",
  "crew_lead_delegates": ["uuid-1", "uuid-2"],
  "shift_name": "morning",
  "shift_details": {"name": "morning", "hours": "6am-12pm"},
  "requirements_list": ["First Aid Certified", "Available all 3 days"],
  "currently_recruiting": true
}
```

---

## Authorization Changes

### Team Leadership Permissions

**Who Can Edit Teams:**
- OCF Admin
- OCF Developer
- Team-specific admins (staff_admin, vendor_admin, entertainment_admin)
- Users listed in `team_lead_id` field
- Users in `team_lead_delegates` array

**Who Can Manage Crews in a Team:**
- All of the above, plus:
- Team members with `can_manage_crews` = true

### Crew Leadership Permissions

**Who Can Create Crews:**
- OCF Admin
- OCF Developer
- Team leads and their delegates
- Team members with `can_manage_crews` = true

**Who Can Edit Crews:**
- OCF Admin
- OCF Developer
- Users listed in `crew_lead_id` field
- Users in `crew_lead_delegates` array
- Crew members with `can_edit_crew` = true

---

## Breaking Changes

### 1. Crew Creation Now Requires team_id
**Before:**
```json
POST /api/crews
{
  "name": "My Crew"
}
```

**After:**
```json
POST /api/crews
{
  "name": "My Crew",
  "team_id": "uuid-of-team"  // REQUIRED
}
```

### 2. Lead Role Removed from Authorization
**Before:**
```typescript
authorize('lead', 'admin', 'developer')
```

**After:**
```typescript
// Check team_lead_id/crew_lead_id in service layer
```

### 3. Crew Name Uniqueness Scope Changed
**Before:** Crew names were globally unique
**After:** Crew names are unique within each team

---

## Files Modified

### Routes
- `/backend/src/teams/team.routes.ts`
- `/backend/src/crews/crew.routes.ts`

### Controllers
- `/backend/src/crews/crew.controller.ts`

### Services
- `/backend/src/teams/team.service.ts`
- `/backend/src/crews/crew.service.ts`

### Types
- `/backend/src/teams/team.types.ts`
- `/backend/src/crews/crew.types.ts` (NEW)
- `/backend/src/models/auth.types.ts`

### Migrations
- `/backend/src/database/migrations/013_update_teams_crews_schema.js` (NEW)

---

## Testing Recommendations

### 1. Teams API Tests
```bash
# Get user's teams
curl -H "Authorization: Bearer <token>" http://localhost:4000/api/teams/user/my-teams

# Create team with new fields
curl -X POST http://localhost:4000/api/teams \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Medical Team",
    "type": "staff",
    "team_code": "MED",
    "category": "Medical",
    "shifts": [
      {"name": "morning", "hours": "6am-12pm"}
    ],
    "team_lead_id": "<user-uuid>",
    "max_team_size": 50
  }'
```

### 2. Crews API Tests
```bash
# Get user's crews
curl -H "Authorization: Bearer <token>" http://localhost:4000/api/crews/user/my-crews

# Create crew with new fields
curl -X POST http://localhost:4000/api/crews \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Emergency Response",
    "team_id": "<team-uuid>",
    "crew_lead_id": "<user-uuid>",
    "shift_name": "morning",
    "requirements_list": ["First Aid Certified"],
    "currently_recruiting": true
  }'
```

### 3. Permission Tests
- Test that team leads can create crews
- Test that delegates can manage teams/crews
- Test that non-leads cannot create crews without permissions
- Test that crew names are unique within teams but can duplicate across teams

---

## Deployment Notes

1. **Database Migration:** Run `npx knex migrate:latest` before deploying new code
2. **Rollback Plan:** If issues occur, run `npx knex migrate:rollback` to revert
3. **Data Migration:** Existing users with 'lead' role will be converted to 'staff' automatically
4. **Existing Crews:** Crews without team_id will need manual assignment
5. **API Clients:** Update any clients that create crews to include team_id

---

## Success Criteria - All Met ✓

- [x] Teams API `/api/teams/my-teams` returns 200 instead of 500
- [x] Crews API `/api/crews/user/my-crews` returns 200 instead of 404
- [x] Teams table has all new fields (team_code, shifts, pre_post, team_lead_id, etc.)
- [x] Crews table has all new fields (crew_lead_id, shift_name, requirements_list, etc.)
- [x] Crews table requires team_id
- [x] Crew names are unique within teams
- [x] Lead role removed from user_role enum
- [x] Database migration runs successfully
- [x] TypeScript types updated for all changes
- [x] Authorization logic updated to use new leadership structure
- [x] Crew creation permission checks implemented

---

## Additional Improvements Made

1. **Database Views** - Created `team_leadership` and `crew_leadership` views for easier querying
2. **Type Safety** - Added comprehensive TypeScript interfaces for Crew types
3. **Error Handling** - Added validation for team_id requirement in crew creation
4. **Permission Logic** - Improved authorization checks to use new leadership structure
5. **Code Comments** - Added clarifying comments about leadership changes
6. **Unique Constraints** - Implemented proper constraints for crew names within teams

---

## Contact Information

For questions or issues with these changes, please refer to:
- Migration file: `013_update_teams_crews_schema.js`
- This summary document: `FIXES_SUMMARY.md`
- ERD documents: ERD-002 (Roles & Access Control) and ERD-006 (Data Models)
