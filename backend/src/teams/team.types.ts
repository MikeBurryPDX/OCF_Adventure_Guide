export enum TeamType {
  STAFF = 'staff',
  VENDOR = 'vendor',
  ENTERTAINMENT = 'entertainment'
}

export interface TeamShift {
  name: string;
  hours: string;
  description?: string;
  days?: string[];
}

export interface Team {
  id: string;
  name: string;
  code?: string;
  team_code?: string; // Unique team code (e.g., 'MED' for Medical)
  description?: string;
  type: TeamType;
  category?: string;
  email?: string;
  phone?: string;
  website?: string;
  max_crews: number;
  max_members_per_crew: number;
  max_team_size?: number; // Maximum team size (null for unlimited)
  is_active: boolean;
  is_recruiting: boolean;
  requires_approval: boolean;
  schedule?: any;
  shifts?: TeamShift[]; // Shift definitions for this team
  pre_post?: boolean; // Early/late working parties flag
  locations?: any;
  requirements?: string[];
  benefits?: string[];
  logo_url?: string;
  banner_url?: string;
  crew_count: number;
  total_member_count: number;
  team_lead_id?: string; // UUID of team lead
  team_lead_delegates?: string[]; // Array of user IDs who can act as team lead
  created_at: Date;
  updated_at: Date;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: 'member' | 'coordinator'; // Note: 'lead' role removed - use team_lead_id instead
  status: 'pending' | 'approved' | 'rejected';
  joined_at: Date;
  left_at?: Date;
  can_manage_crews: boolean;
  can_approve_members: boolean;
  can_send_team_announcements: boolean;
  seasons_active: number;
  past_crews?: any;
  created_at: Date;
  updated_at: Date;
}

export interface TeamApplication {
  id: string;
  team_id: string;
  user_id: string;
  message?: string;
  answers?: any;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: Date;
  review_notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface VendorEntity {
  id: string;
  team_id: string;
  business_name: string;
  dba_name?: string;
  business_type?: string;
  description?: string;
  primary_contact_name?: string;
  primary_contact_email?: string;
  primary_contact_phone?: string;
  booth_number?: string;
  booth_location?: any;
  operating_hours?: any;
  license_number?: string;
  license_expiry?: Date;
  insurance_verified: boolean;
  health_permit_verified: boolean;
  is_active: boolean;
  is_approved: boolean;
  years_participating: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateTeamInput {
  name: string;
  code?: string;
  team_code?: string; // Unique team code
  description?: string;
  type: TeamType;
  category?: string;
  email?: string;
  phone?: string;
  website?: string;
  max_crews?: number;
  max_members_per_crew?: number;
  max_team_size?: number;
  is_recruiting?: boolean;
  requires_approval?: boolean;
  schedule?: any;
  shifts?: TeamShift[];
  pre_post?: boolean;
  locations?: any;
  requirements?: string[];
  benefits?: string[];
  team_lead_id?: string;
  team_lead_delegates?: string[];
}

export interface UpdateTeamInput {
  name?: string;
  code?: string;
  team_code?: string;
  description?: string;
  category?: string;
  email?: string;
  phone?: string;
  website?: string;
  max_crews?: number;
  max_members_per_crew?: number;
  max_team_size?: number;
  is_active?: boolean;
  is_recruiting?: boolean;
  requires_approval?: boolean;
  schedule?: any;
  shifts?: TeamShift[];
  pre_post?: boolean;
  locations?: any;
  requirements?: string[];
  benefits?: string[];
  team_lead_id?: string;
  team_lead_delegates?: string[];
}