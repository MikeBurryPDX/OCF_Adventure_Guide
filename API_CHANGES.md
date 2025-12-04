# API Changes - Teams and Crews

## Quick Reference Guide

### Teams API

#### Get User's Teams
```
GET /api/teams/user/my-teams
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Medical Team",
      "team_code": "MED",
      "type": "staff",
      "category": "Medical",
      "shifts": [
        {"name": "morning", "hours": "6am-12pm"},
        {"name": "afternoon", "hours": "12pm-6pm"}
      ],
      "team_lead_id": "uuid-of-lead",
      "team_lead_delegates": ["uuid-1", "uuid-2"],
      "max_team_size": 100,
      "pre_post": true
    }
  ]
}
```

#### Create Team
```
POST /api/teams
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Medical Team",
  "type": "staff",
  "team_code": "MED",
  "category": "Medical",
  "description": "OCF Medical Staff",
  "shifts": [
    {
      "name": "morning",
      "hours": "6am-12pm",
      "description": "Morning shift coverage"
    },
    {
      "name": "afternoon",
      "hours": "12pm-6pm",
      "description": "Afternoon shift coverage"
    }
  ],
  "pre_post": true,
  "team_lead_id": "uuid-of-user",
  "team_lead_delegates": ["uuid-1", "uuid-2"],
  "max_team_size": 50,
  "is_recruiting": true,
  "requires_approval": true
}
```

**New Fields:**
- `team_code` - Short unique code (e.g., 'MED', 'SEC', 'ENT')
- `shifts` - Array of shift definitions
- `pre_post` - Flag for early/late working parties
- `team_lead_id` - UUID of team lead
- `team_lead_delegates` - Array of delegate user UUIDs
- `max_team_size` - Maximum team size (null for unlimited)

---

### Crews API

#### Get User's Crews
```
GET /api/crews/user/my-crews
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Emergency Response",
      "code": "MED_EMR",
      "team_id": "uuid-of-team",
      "crew_lead_id": "uuid-of-lead",
      "crew_lead_delegates": ["uuid-1", "uuid-2"],
      "shift_name": "morning",
      "shift_details": {
        "name": "morning",
        "hours": "6am-12pm"
      },
      "requirements_list": [
        "First Aid Certified",
        "Available all 3 days"
      ],
      "currently_recruiting": true
    }
  ]
}
```

#### Create Crew
```
POST /api/crews
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Emergency Response",
  "team_id": "uuid-of-team",
  "description": "First response medical crew",
  "crew_lead_id": "uuid-of-user",
  "crew_lead_delegates": ["uuid-1", "uuid-2"],
  "shift_name": "morning",
  "shift_details": {
    "name": "morning",
    "hours": "6am-12pm",
    "description": "Morning shift"
  },
  "requirements_list": [
    "First Aid Certified",
    "CPR Certified",
    "Available all 3 days"
  ],
  "currently_recruiting": true,
  "max_members": 30,
  "requires_approval": true
}
```

**New Required Fields:**
- `team_id` - **REQUIRED** - UUID of the parent team

**New Optional Fields:**
- `crew_lead_id` - UUID of crew lead
- `crew_lead_delegates` - Array of delegate user UUIDs
- `shift_name` - Name of assigned shift
- `shift_details` - Full shift details
- `requirements_list` - Array of requirement strings
- `currently_recruiting` - Explicit recruitment flag

**Removed Fields:**
- `category` - Now inherited from team
- `shift_type` - Replaced by `shift_name` and `shift_details`

---

## Authorization Changes

### Who Can Create Teams
- OCF Admin (`admin`)
- OCF Developer (`developer`)
- Team-specific admins (`staff_admin`, `vendor_admin`, `entertainment_admin`)

### Who Can Edit Teams
- OCF Admin
- OCF Developer
- Team-specific admins
- Team lead (user in `team_lead_id` field)
- Team lead delegates (users in `team_lead_delegates` array)

### Who Can Create Crews
- OCF Admin
- OCF Developer
- Team leads and their delegates
- Team members with `can_manage_crews` permission

### Who Can Edit Crews
- OCF Admin
- OCF Developer
- Crew lead (user in `crew_lead_id` field)
- Crew lead delegates (users in `crew_lead_delegates` array)
- Crew members with `can_edit_crew` permission

---

## Migration Notes

### Breaking Change: team_id Now Required for Crews

**Before:**
```json
POST /api/crews
{
  "name": "My Crew",
  "category": "medical"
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

### Crew Name Uniqueness Changed

**Before:** Crew names were globally unique across all crews.

**After:** Crew names are unique only within each team. This means:
- Two crews can have the same name if they belong to different teams
- Crew names must be unique within the same team

**Example:**
```
Team A -> Crew "Medical Response" ✓
Team B -> Crew "Medical Response" ✓ (Different team, so allowed)
Team A -> Crew "Medical Response" ✗ (Same team, duplicate name)
```

### Lead Role Removed

**Before:** Users could have role = 'lead'

**After:** Leadership is now an attribute of membership:
- Users with role = 'lead' automatically migrated to role = 'staff'
- Leadership is tracked via `team_lead_id` and `crew_lead_id` fields
- Teams can have multiple delegates via `team_lead_delegates` array

---

## Example Workflows

### Creating a Team with Shifts
```bash
curl -X POST http://localhost:4000/api/teams \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Security Team",
    "type": "staff",
    "team_code": "SEC",
    "category": "Security",
    "shifts": [
      {
        "name": "day",
        "hours": "8am-8pm",
        "description": "Daytime patrol"
      },
      {
        "name": "night",
        "hours": "8pm-8am",
        "description": "Nighttime patrol"
      }
    ],
    "team_lead_id": "user-uuid",
    "max_team_size": 100,
    "is_recruiting": true
  }'
```

### Creating a Crew in That Team
```bash
curl -X POST http://localhost:4000/api/crews \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Main Gate Security",
    "team_id": "team-uuid",
    "crew_lead_id": "user-uuid",
    "shift_name": "day",
    "shift_details": {
      "name": "day",
      "hours": "8am-8pm",
      "description": "Daytime patrol"
    },
    "requirements_list": [
      "Security training completed",
      "Radio certified"
    ],
    "currently_recruiting": true,
    "max_members": 12
  }'
```

### Updating Team Leadership
```bash
curl -X PUT http://localhost:4000/api/teams/team-uuid \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "team_lead_id": "new-lead-uuid",
    "team_lead_delegates": ["delegate-1-uuid", "delegate-2-uuid"]
  }'
```

---

## Error Responses

### Missing team_id When Creating Crew
```json
{
  "success": false,
  "error": {
    "message": "team_id is required",
    "code": 400
  }
}
```

### Duplicate Crew Name in Team
```json
{
  "success": false,
  "error": {
    "message": "Crew name already exists in this team",
    "code": 400
  }
}
```

### Insufficient Permissions to Create Crew
```json
{
  "success": false,
  "error": {
    "message": "You do not have permission to create crews in this team",
    "code": 403
  }
}
```

---

## Testing Checklist

- [ ] Can fetch user's teams via `/api/teams/user/my-teams`
- [ ] Can fetch user's crews via `/api/crews/user/my-crews`
- [ ] Can create team with new fields (shifts, team_lead_id, etc.)
- [ ] Can create crew with team_id (required)
- [ ] Team lead can create crews in their team
- [ ] Team lead delegates can manage team
- [ ] Crew lead can edit their crew
- [ ] Crew names are unique within teams but not globally
- [ ] Cannot create crew without team_id
- [ ] Non-team-leads cannot create crews without permission
