// Vendor Application Types
export type VendorApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface VendorApplication {
  id: string;
  user_id: string;
  business_name: string;
  dba_name?: string;
  business_type: string;
  business_description?: string;
  website?: string;
  primary_contact_name: string;
  primary_contact_email: string;
  primary_contact_phone: string;
  secondary_contact_name?: string;
  secondary_contact_email?: string;
  secondary_contact_phone?: string;
  products_services?: string;
  booth_size_preference?: string;
  special_requirements?: string;
  years_in_business?: number;
  previous_fair_participation: boolean;
  previous_fair_details?: string;
  tax_id?: string;
  license_number?: string;
  license_expiry?: Date;
  has_insurance: boolean;
  insurance_provider?: string;
  insurance_policy_number?: string;
  insurance_expiry?: Date;
  documents?: any;
  status: VendorApplicationStatus;
  reviewed_by?: string;
  reviewed_at?: Date;
  review_notes?: string;
  rejection_reason?: string;
  additional_info?: any;
  application_year: number;
  application_fee_paid?: number;
  fee_paid: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateVendorApplicationInput {
  user_id: string;
  business_name: string;
  dba_name?: string;
  business_type: string;
  business_description?: string;
  website?: string;
  primary_contact_name: string;
  primary_contact_email: string;
  primary_contact_phone: string;
  secondary_contact_name?: string;
  secondary_contact_email?: string;
  secondary_contact_phone?: string;
  products_services?: string;
  booth_size_preference?: string;
  special_requirements?: string;
  years_in_business?: number;
  previous_fair_participation?: boolean;
  previous_fair_details?: string;
  tax_id?: string;
  license_number?: string;
  license_expiry?: Date;
  has_insurance?: boolean;
  insurance_provider?: string;
  insurance_policy_number?: string;
  insurance_expiry?: Date;
  documents?: any;
  additional_info?: any;
  application_year: number;
}

export interface UpdateVendorApplicationInput {
  business_name?: string;
  dba_name?: string;
  business_type?: string;
  business_description?: string;
  website?: string;
  primary_contact_name?: string;
  primary_contact_email?: string;
  primary_contact_phone?: string;
  products_services?: string;
  booth_size_preference?: string;
  special_requirements?: string;
  documents?: any;
  additional_info?: any;
}

export interface ReviewVendorApplicationInput {
  status: 'approved' | 'rejected';
  review_notes?: string;
  rejection_reason?: string;
}

export interface VendorApplicationQueryParams {
  status?: VendorApplicationStatus;
  business_type?: string;
  application_year?: number;
  user_id?: string;
  limit?: number;
  offset?: number;
}

// Vendor Profile Types (from booths/vendor_entities)
export interface VendorProfile {
  id: string;
  booth_id?: string;
  business_name: string;
  description?: string;
  booth_number?: string;
  booth_location?: any;
  products?: string[];
  operating_hours?: any;
  contact_email?: string;
  contact_phone?: string;
  website?: string;
  social_media?: any;
  logo_url?: string;
  banner_url?: string;
  photos?: string[];
  categories?: string[];
  tags?: string[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface UpdateVendorProfileInput {
  business_name?: string;
  description?: string;
  products?: string[];
  operating_hours?: any;
  contact_email?: string;
  contact_phone?: string;
  website?: string;
  social_media?: any;
  logo_url?: string;
  banner_url?: string;
  photos?: string[];
  categories?: string[];
  tags?: string[];
  is_active?: boolean;
}

// Booth Assignment Types
export interface BoothAssignment {
  vendor_id: string;
  booth_id: string;
  booth_number: string;
  season_year: number;
}

export interface CreateBoothAssignmentInput {
  vendor_id: string;
  booth_number: string;
  booth_location?: any;
}
