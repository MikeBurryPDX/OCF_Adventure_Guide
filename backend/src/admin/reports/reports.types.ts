// Report Types
export type ReportCategory = 'users' | 'teams' | 'vendors' | 'events' | 'analytics';
export type ReportType = 'table' | 'chart' | 'summary' | 'custom';
export type ChartType = 'bar' | 'line' | 'pie' | 'doughnut' | 'area' | 'table';

// User Analytics Types
export interface UserStats {
  total_users: number;
  users_by_role: Record<string, number>;
  users_by_staff_type: Record<string, number>;
  active_today: number;
  active_this_week: number;
  active_this_month: number;
  new_users_today: number;
  new_users_this_week: number;
  new_users_this_month: number;
  email_verified_count: number;
  email_verified_percentage: number;
}

export interface UserGrowthData {
  date: string;
  total_users: number;
  new_users: number;
}

export interface UserActivityData {
  user_id: string;
  username: string;
  email: string;
  role: string;
  last_login: Date | null;
  login_count: number;
  session_count: number;
}

// Team/Crew Analytics Types
export interface TeamStats {
  total_teams: number;
  teams_by_type: Record<string, number>;
  teams_by_category: Record<string, number>;
  active_teams: number;
  recruiting_teams: number;
  total_team_members: number;
  average_members_per_team: number;
  total_crews: number;
  average_crews_per_team: number;
}

export interface CrewStats {
  total_crews: number;
  crews_by_team_type: Record<string, number>;
  active_crews: number;
  recruiting_crews: number;
  total_crew_members: number;
  average_members_per_crew: number;
  crews_at_capacity: number;
}

export interface TeamMembershipData {
  team_id: string;
  team_name: string;
  team_type: string;
  member_count: number;
  crew_count: number;
  max_members_per_crew: number;
  is_recruiting: boolean;
  created_at: Date;
}

// Event/Activity Analytics Types
export interface ActivityStats {
  total_logins_today: number;
  total_logins_this_week: number;
  total_logins_this_month: number;
  peak_activity_hour: number;
  peak_activity_day: string;
}

export interface EventTimelineData {
  date: string;
  event_type: string;
  count: number;
}

// Vendor Analytics Types
export interface VendorStats {
  total_vendors: number;
  vendors_by_type: Record<string, number>;
  pending_applications: number;
  approved_vendors: number;
  rejected_applications: number;
  vendors_with_booths: number;
  total_vendor_revenue: number;
}

// Report Definition Types
export interface ReportDefinition {
  id: string;
  name: string;
  key: string;
  description?: string;
  category: ReportCategory;
  report_type: ReportType;
  query?: string;
  query_params?: any;
  columns?: any;
  filters?: any;
  aggregations?: any;
  chart_type?: ChartType;
  chart_config?: any;
  allowed_roles?: string[];
  is_public: boolean;
  is_scheduled: boolean;
  schedule_cron?: string;
  schedule_recipients?: any;
  is_active: boolean;
  execution_timeout: number;
  created_by: string;
  updated_by?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateReportDefinitionInput {
  name: string;
  key: string;
  description?: string;
  category: ReportCategory;
  report_type: ReportType;
  query?: string;
  query_params?: any;
  columns?: any;
  filters?: any;
  aggregations?: any;
  chart_type?: ChartType;
  chart_config?: any;
  allowed_roles?: string[];
  is_public?: boolean;
  is_scheduled?: boolean;
  schedule_cron?: string;
  schedule_recipients?: any;
  execution_timeout?: number;
}

export interface UpdateReportDefinitionInput {
  name?: string;
  description?: string;
  category?: ReportCategory;
  report_type?: ReportType;
  query?: string;
  query_params?: any;
  columns?: any;
  filters?: any;
  aggregations?: any;
  chart_type?: ChartType;
  chart_config?: any;
  allowed_roles?: string[];
  is_public?: boolean;
  is_scheduled?: boolean;
  schedule_cron?: string;
  schedule_recipients?: any;
  is_active?: boolean;
  execution_timeout?: number;
}

// Report Execution Types
export interface ReportExecution {
  id: string;
  report_definition_id: string;
  executed_by?: string;
  parameters?: any;
  status: 'running' | 'completed' | 'failed';
  execution_time_ms?: number;
  row_count?: number;
  error_message?: string;
  output_format?: string;
  output_url?: string;
  started_at: Date;
  completed_at?: Date;
}

export interface ExecuteReportInput {
  report_key: string;
  parameters?: any;
  output_format?: 'json' | 'csv' | 'pdf';
}

// Query Parameters
export interface ReportQueryParams {
  category?: ReportCategory;
  is_active?: boolean;
  is_public?: boolean;
}

export interface DateRangeParams {
  start_date?: string;
  end_date?: string;
}

export interface PaginationParams {
  limit?: number;
  offset?: number;
}
