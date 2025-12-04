export interface Crew {
  id: string;
  team_id: string;
  name: string;
  code?: string;
  description?: string;
  max_members?: number;
  crew_lead_id?: string;
  crew_lead_delegate_ids?: string[];
  shift_id?: string;
  requirements?: string[];
  is_active: boolean;
  is_recruiting: boolean;
  requires_approval: boolean;
  created_at: string;
  updated_at: string;

  // Team fields from JOIN query
  team_name?: string;
  team_code?: string;
  team_category?: string;
  team_type?: string;

  // Relations
  team?: {
    id: string;
    name: string;
    type: string;
    code?: string;
    category?: string;
    shifts?: Array<{ name: string; hours: number }>;
  };
  member_count?: number;
}

export interface CreateCrewInput {
  team_id: string;
  name: string;
  code?: string;
  description?: string;
  max_members?: number;
  crew_lead_id?: string;
  crew_lead_delegate_ids?: string[];
  shift_id?: string;
  requirements?: string[];
  is_active?: boolean;
  is_recruiting?: boolean;
}