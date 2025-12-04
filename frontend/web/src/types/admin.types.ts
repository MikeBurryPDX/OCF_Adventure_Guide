// ============================================================================
// Settings Types
// ============================================================================

export interface TeamCategory {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTeamCategoryInput {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  display_order?: number;
  is_active?: boolean;
}

export interface UpdateTeamCategoryInput {
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  display_order?: number;
  is_active?: boolean;
}

export type SystemSettingType = 'string' | 'number' | 'boolean' | 'json';
export type SystemSettingCategory = 'general' | 'email' | 'security' | 'features' | 'notifications' | 'maps' | 'storage';

export interface SystemSetting {
  id: string;
  key: string;
  value: string;
  type: SystemSettingType;
  description?: string;
  category: SystemSettingCategory;
  is_public: boolean;
  is_editable: boolean;
  validation_rules?: any;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSystemSettingInput {
  key: string;
  value: string;
  type: SystemSettingType;
  description?: string;
  category: SystemSettingCategory;
  is_public?: boolean;
  is_editable?: boolean;
  validation_rules?: any;
}

export interface UpdateSystemSettingInput {
  value?: string;
  type?: SystemSettingType;
  description?: string;
  category?: SystemSettingCategory;
  is_public?: boolean;
  is_editable?: boolean;
  validation_rules?: any;
}

export type RolloutStrategy = 'all' | 'percentage' | 'whitelist' | 'beta';
export type FeatureFlagEnvironment = 'all' | 'development' | 'staging' | 'production';

export interface FeatureFlag {
  id: string;
  name: string;
  key: string;
  description?: string;
  is_enabled: boolean;
  rollout_strategy: RolloutStrategy;
  rollout_config?: {
    percentage?: number;
    whitelisted_users?: string[];
    beta_teams?: string[];
  };
  environment: FeatureFlagEnvironment;
  start_date?: string;
  end_date?: string;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateFeatureFlagInput {
  name: string;
  key: string;
  description?: string;
  is_enabled?: boolean;
  rollout_strategy?: RolloutStrategy;
  rollout_config?: {
    percentage?: number;
    whitelisted_users?: string[];
    beta_teams?: string[];
  };
  environment?: FeatureFlagEnvironment;
  start_date?: string;
  end_date?: string;
}

export interface UpdateFeatureFlagInput {
  name?: string;
  description?: string;
  is_enabled?: boolean;
  rollout_strategy?: RolloutStrategy;
  rollout_config?: {
    percentage?: number;
    whitelisted_users?: string[];
    beta_teams?: string[];
  };
  environment?: FeatureFlagEnvironment;
  start_date?: string;
  end_date?: string;
}

// ============================================================================
// Reports Types
// ============================================================================

export interface DashboardSummary {
  total_users: number;
  total_teams: number;
  total_crews: number;
  total_vendors: number;
  active_sessions: number;
  recent_signups: number;
  pending_applications: number;
  active_feature_flags: number;
}

export interface UserStats {
  total_users: number;
  users_by_role: { [key: string]: number };
  users_by_staff_type: { [key: string]: number };
  active_users_last_30_days: number;
  new_users_last_30_days: number;
}

export interface UserGrowthData {
  date: string;
  new_users: number;
  total_users: number;
}

export interface UserActivityData {
  date: string;
  logins: number;
  active_users: number;
}

export interface TeamStats {
  total_teams: number;
  teams_by_type: { [key: string]: number };
  teams_by_category: { [key: string]: number };
  active_teams: number;
  recruiting_teams: number;
  average_team_size: number;
}

export interface CrewStats {
  total_crews: number;
  crews_by_season: { [key: string]: number };
  total_crew_members: number;
  average_crew_size: number;
  active_crews: number;
}

export interface VendorStats {
  total_vendors: number;
  active_vendors: number;
  pending_applications: number;
  approved_applications: number;
  rejected_applications: number;
  vendors_with_booths: number;
  total_booths: number;
  total_products: number;
}

// ============================================================================
// Security Types
// ============================================================================

export interface SecurityLog {
  id: string;
  user_id?: string;
  event_type: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  description: string;
  ip_address?: string;
  user_agent?: string;
  request_path?: string;
  metadata?: any;
  created_at: string;
}

export interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  category: string;
  affected_user_id?: string;
  assigned_to?: string;
  resolution_notes?: string;
  resolved_at?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSecurityIncidentInput {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  affected_user_id?: string;
  assigned_to?: string;
}

export interface UpdateSecurityIncidentInput {
  title?: string;
  description?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  status?: 'open' | 'investigating' | 'resolved' | 'closed';
  category?: string;
  affected_user_id?: string;
  assigned_to?: string;
  resolution_notes?: string;
}

export interface ActiveSession {
  id: string;
  user_id: string;
  user_email: string;
  user_role: string;
  ip_address?: string;
  user_agent?: string;
  last_activity: string;
  created_at: string;
  expires_at: string;
}

export interface SecurityStats {
  total_logs: number;
  logs_by_severity: { [key: string]: number };
  failed_login_attempts_24h: number;
  active_incidents: number;
  incidents_by_severity: { [key: string]: number };
  suspicious_ips_count: number;
}

// ============================================================================
// Vendor Types
// ============================================================================

export interface VendorApplication {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  description: string;
  website?: string;
  phone?: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected' | 'revision_requested';
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateVendorApplicationInput {
  user_id: string;
  business_name: string;
  business_type: string;
  description: string;
  website?: string;
  phone?: string;
  email: string;
}

export interface UpdateVendorApplicationInput {
  business_name?: string;
  business_type?: string;
  description?: string;
  website?: string;
  phone?: string;
  email?: string;
}

export interface ReviewVendorApplicationInput {
  status: 'approved' | 'rejected' | 'revision_requested';
  review_notes?: string;
}

export interface VendorProfile {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  description: string;
  website?: string;
  phone?: string;
  email: string;
  logo_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VendorBooth {
  id: string;
  vendor_id: string;
  booth_number: string;
  location: any;
  season: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AssignBoothInput {
  vendor_id: string;
  booth_number: string;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  season?: number;
}

// ============================================================================
// Content Types
// ============================================================================

export type ContentType = 'announcement' | 'faq' | 'page' | 'poi';
export type ContentStatus = 'draft' | 'published' | 'archived';

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  status: ContentStatus;
  category?: string;
  target_roles?: string[];
  metadata?: any;
  published_at?: string;
  author_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateContentItemInput {
  type: ContentType;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  status?: ContentStatus;
  category?: string;
  target_roles?: string[];
  metadata?: any;
}

export interface UpdateContentItemInput {
  title?: string;
  slug?: string;
  content?: string;
  excerpt?: string;
  status?: ContentStatus;
  category?: string;
  target_roles?: string[];
  metadata?: any;
}

export interface POI {
  id: string;
  name: string;
  category: string;
  description?: string;
  location: any;
  properties?: any;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatePOIInput {
  name: string;
  category: string;
  description?: string;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties?: any;
  is_active?: boolean;
}

export interface UpdatePOIInput {
  name?: string;
  category?: string;
  description?: string;
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties?: any;
  is_active?: boolean;
}

export interface ContentStatistics {
  total_items: number;
  items_by_type: { [key: string]: number };
  items_by_status: { [key: string]: number };
  published_items: number;
  draft_items: number;
  total_pois: number;
  active_pois: number;
}
