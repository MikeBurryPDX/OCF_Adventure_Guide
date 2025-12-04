export interface CrewShift {
  name: string;
  hours: string;
  description?: string;
  days?: string[];
}

export interface Crew {
  id: string;
  name: string;
  code?: string;
  description?: string;
  team_id: string; // Required - crews must belong to a team

  // Contact info
  email?: string;
  phone?: string;
  website?: string;

  // Leadership
  lead_id?: string; // Legacy field, use crew_lead_id
  co_lead_id?: string; // Legacy field
  crew_lead_id?: string; // New field - UUID of crew lead
  crew_lead_delegates?: string[]; // Array of user IDs who can act as crew lead

  // Shift information
  shift_name?: string; // e.g., 'morning', 'afternoon', 'evening'
  shift_details?: CrewShift; // Full shift details from team's shifts
  shift_info?: any; // Legacy field
  crew_type?: string; // 'roamer', 'stationary', 'backup', etc.

  // Settings
  max_members: number;
  is_active: boolean;
  is_recruiting: boolean;
  currently_recruiting?: boolean; // New field - explicit recruitment flag
  visibility: 'public' | 'friends' | 'crew' | 'private';
  requires_approval: boolean;

  // Metadata
  meeting_info?: any;
  requirements?: string[];
  requirements_list?: string[]; // New field - explicit requirements array
  benefits?: string[];
  logo_url?: string;
  banner_url?: string;

  // Stats
  member_count: number;
  year_founded?: number;

  created_at: Date;
  updated_at: Date;
}

export interface CrewMember {
  id: string;
  crew_id: string;
  user_id: string;
  team_id?: string; // Added by trigger when crew belongs to a team

  // Member info
  role: 'lead' | 'co-lead' | 'member'; // Note: 'lead' role here is different from user role
  status: 'pending' | 'approved' | 'rejected' | 'removed';
  joined_at: Date;
  left_at?: Date;
  years_active?: number;

  // Permissions
  can_edit_crew: boolean;
  can_manage_members: boolean;
  can_send_announcements: boolean;

  // Activity tracking
  hours_contributed?: number;
  shifts_completed?: number;
  badges?: any;
  notes?: string;

  created_at: Date;
  updated_at: Date;
}

export interface CrewApplication {
  id: string;
  crew_id: string;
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

export interface CreateCrewInput {
  name: string;
  code?: string;
  description?: string;
  team_id: string; // Required

  // Contact info
  email?: string;
  phone?: string;
  website?: string;

  // Leadership
  crew_lead_id?: string;
  crew_lead_delegates?: string[];

  // Shift
  shift_name?: string;
  shift_details?: CrewShift;

  // Settings
  max_members?: number;
  is_recruiting?: boolean;
  currently_recruiting?: boolean;
  visibility?: 'public' | 'friends' | 'crew' | 'private';
  requires_approval?: boolean;

  // Metadata
  meeting_info?: any;
  requirements?: string[];
  requirements_list?: string[];
  benefits?: string[];
  logo_url?: string;
  banner_url?: string;
  crew_type?: string;
  year_founded?: number;
}

export interface UpdateCrewInput {
  name?: string;
  code?: string;
  description?: string;

  // Contact info
  email?: string;
  phone?: string;
  website?: string;

  // Leadership
  crew_lead_id?: string;
  crew_lead_delegates?: string[];

  // Shift
  shift_name?: string;
  shift_details?: CrewShift;

  // Settings
  max_members?: number;
  is_active?: boolean;
  is_recruiting?: boolean;
  currently_recruiting?: boolean;
  visibility?: 'public' | 'friends' | 'crew' | 'private';
  requires_approval?: boolean;

  // Metadata
  meeting_info?: any;
  requirements?: string[];
  requirements_list?: string[];
  benefits?: string[];
  logo_url?: string;
  banner_url?: string;
}
