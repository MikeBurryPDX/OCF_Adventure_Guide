export interface User {
  id: string;
  email: string;
  username?: string;
  password_hash?: string;
  first_name?: string;
  last_name?: string;
  display_name?: string;
  phone?: string;
  role: UserRole;
  staff_type?: StaffType;
  email_verified: boolean;
  phone_verified: boolean;
  two_factor_enabled: boolean;
  two_factor_secret?: string;
  recovery_codes?: string;
  google_id?: string;
  facebook_id?: string;
  apple_id?: string;
  profile_visibility: PrivacyLevel;
  location_visibility: PrivacyLevel;
  contact_visibility: PrivacyLevel;
  searchable: boolean;
  bio?: string;
  avatar_url?: string;
  emergency_contact?: any;
  dietary_restrictions?: any;
  accessibility_needs?: any;
  is_active: boolean;
  is_banned: boolean;
  last_login_at?: Date;
  last_login_ip?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Session {
  id: string;
  user_id: string;
  token: string;
  refresh_token: string;
  ip_address?: string;
  user_agent?: string;
  expires_at: Date;
  refresh_expires_at?: Date;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface LoginDto {
  email: string;
  password: string;
  twoFactorCode?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  staffType?: string;
}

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

export enum StaffType {
  STAFF = 'staff',
  STAFF_SO = 'staff_so',
  VENDOR = 'vendor',
  VENDOR_SO = 'vendor_so',
  ENTERTAINER = 'entertainer',
  ENTERTAINER_SO = 'entertainer_so'
}

export enum PrivacyLevel {
  PUBLIC = 'public',
  CREW_ONLY = 'crew_only',
  STAFF_ONLY = 'staff_only',
  PRIVATE = 'private'
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled'
}