// Security Log Types
export type SecurityEventType =
  | 'login'
  | 'logout'
  | 'failed_login'
  | 'password_change'
  | 'password_reset_request'
  | 'password_reset_complete'
  | 'email_change'
  | 'two_factor_enabled'
  | 'two_factor_disabled'
  | 'account_locked'
  | 'account_unlocked'
  | 'permission_change'
  | 'api_key_created'
  | 'api_key_revoked'
  | 'suspicious_activity';

export type SecuritySeverity = 'info' | 'warning' | 'critical';
export type DeviceType = 'mobile' | 'desktop' | 'tablet' | 'unknown';

export interface SecurityLog {
  id: string;
  user_id?: string;
  event_type: SecurityEventType;
  severity: SecuritySeverity;
  ip_address?: string;
  user_agent?: string;
  metadata?: any;
  location?: string;
  device_type?: DeviceType;
  is_successful: boolean;
  failure_reason?: string;
  created_at: Date;
}

export interface CreateSecurityLogInput {
  user_id?: string;
  event_type: SecurityEventType;
  severity?: SecuritySeverity;
  ip_address?: string;
  user_agent?: string;
  metadata?: any;
  location?: string;
  device_type?: DeviceType;
  is_successful?: boolean;
  failure_reason?: string;
}

export interface SecurityLogQueryParams {
  user_id?: string;
  event_type?: SecurityEventType;
  severity?: SecuritySeverity;
  start_date?: string;
  end_date?: string;
  is_successful?: boolean;
  limit?: number;
  offset?: number;
}

// Security Incident Types
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IncidentStatus = 'open' | 'investigating' | 'resolved' | 'closed';
export type IncidentType =
  | 'unauthorized_access'
  | 'data_breach'
  | 'suspicious_activity'
  | 'brute_force_attack'
  | 'sql_injection'
  | 'xss_attack'
  | 'ddos_attack'
  | 'malware'
  | 'phishing'
  | 'account_takeover'
  | 'other';

export interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  affected_user_id?: string;
  incident_type: IncidentType;
  ip_address?: string;
  affected_resources?: any;
  actions_taken?: any;
  notes?: string;
  reported_by?: string;
  assigned_to?: string;
  detected_at: Date;
  resolved_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSecurityIncidentInput {
  title: string;
  description: string;
  severity: IncidentSeverity;
  affected_user_id?: string;
  incident_type: IncidentType;
  ip_address?: string;
  affected_resources?: any;
  actions_taken?: any;
  notes?: string;
}

export interface UpdateSecurityIncidentInput {
  title?: string;
  description?: string;
  severity?: IncidentSeverity;
  status?: IncidentStatus;
  incident_type?: IncidentType;
  affected_resources?: any;
  actions_taken?: any;
  notes?: string;
  assigned_to?: string;
  resolved_at?: Date;
}

export interface SecurityIncidentQueryParams {
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  incident_type?: IncidentType;
  affected_user_id?: string;
  assigned_to?: string;
  start_date?: string;
  end_date?: string;
  limit?: number;
  offset?: number;
}

// Authentication Policy Types
export interface AuthenticationPolicy {
  id: string;
  name: string;
  description?: string;
  password_min_length: number;
  password_require_uppercase: boolean;
  password_require_lowercase: boolean;
  password_require_numbers: boolean;
  password_require_special_chars: boolean;
  password_expiry_days?: number;
  max_login_attempts: number;
  lockout_duration_minutes: number;
  session_timeout_minutes: number;
  require_two_factor: boolean;
  allowed_ip_ranges?: string[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface UpdateAuthenticationPolicyInput {
  name?: string;
  description?: string;
  password_min_length?: number;
  password_require_uppercase?: boolean;
  password_require_lowercase?: boolean;
  password_require_numbers?: boolean;
  password_require_special_chars?: boolean;
  password_expiry_days?: number;
  max_login_attempts?: number;
  lockout_duration_minutes?: number;
  session_timeout_minutes?: number;
  require_two_factor?: boolean;
  allowed_ip_ranges?: string[];
}

// Session Management Types
export interface SessionInfo {
  id: string;
  user_id: string;
  username: string;
  email: string;
  ip_address?: string;
  user_agent?: string;
  device_type?: DeviceType;
  location?: string;
  created_at: Date;
  expires_at?: Date;
  last_activity?: Date;
}

export interface SessionQueryParams {
  user_id?: string;
  is_active?: boolean;
  limit?: number;
  offset?: number;
}

// Security Stats Types
export interface SecurityStats {
  total_failed_logins_today: number;
  total_failed_logins_this_week: number;
  unique_users_with_failed_logins: number;
  open_incidents: number;
  critical_incidents: number;
  locked_accounts: number;
  active_sessions: number;
  suspicious_ips: string[];
  recent_critical_events: SecurityLog[];
}
