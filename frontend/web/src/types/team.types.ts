export enum TeamType {
  STAFF = 'staff',
  VENDOR = 'vendor',
  ENTERTAINMENT = 'entertainment'
}

export interface ShiftConfig {
  name: string;
  hours: number;
}

export interface Team {
  id: string;
  name: string;
  code?: string;
  description?: string;
  type: TeamType;
  category?: string;
  email?: string;
  phone?: string;
  website?: string;
  max_crews: number;
  max_members_per_crew: number;
  max_team_size?: number | null;
  is_active: boolean;
  is_recruiting: boolean;
  requires_approval: boolean;
  shifts?: ShiftConfig[];
  pre_post?: boolean;
  team_lead_id?: string;
  team_lead_delegate_ids?: string[];
  schedule?: any;
  locations?: any;
  requirements?: any;
  benefits?: any;
  logo_url?: string;
  banner_url?: string;
  crew_count: number;
  total_member_count: number;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: 'lead' | 'co-lead' | 'member';
  status: 'pending' | 'approved' | 'rejected';
  is_lead?: boolean;
  joined_at: string;
  left_at?: string;
  can_manage_crews: boolean;
  can_approve_members: boolean;
  can_send_team_announcements: boolean;
  seasons_active?: number;
  past_crews?: any;
  user_name?: string;
  user?: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    display_name: string;
    avatar_url?: string;
  };
}

export interface CreateTeamInput {
  name: string;
  code?: string;
  description?: string;
  type: TeamType;
  category?: string;
  email?: string;
  phone?: string;
  website?: string;
  max_crews?: number;
  max_members_per_crew?: number;
  max_team_size?: number | null;
  is_active?: boolean;
  is_recruiting?: boolean;
  requires_approval?: boolean;
  shifts?: ShiftConfig[];
  pre_post?: boolean;
  team_lead_id?: string;
  team_lead_delegate_ids?: string[];
  requirements?: any;
  benefits?: any;
  logo_url?: string;
  banner_url?: string;
}

export interface UpdateTeamInput extends Partial<CreateTeamInput> {
  is_active?: boolean;
}

export interface TeamApplication {
  id: string;
  team_id: string;
  user_id: string;
  message?: string;
  answers?: any;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
  created_at: string;
  user_name?: string;
  user?: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    display_name: string;
  };
}