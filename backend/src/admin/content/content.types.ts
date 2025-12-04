// Content Item Types
export type ContentType = 'announcement' | 'faq' | 'page' | 'alert';

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  target_roles?: string[];
  target_staff_types?: string[];
  target_teams?: string[];
  is_published: boolean;
  is_featured: boolean;
  is_pinned: boolean;
  published_at?: Date;
  expires_at?: Date;
  priority: number;
  featured_image?: string;
  media_gallery?: string[];
  view_count: number;
  allow_comments: boolean;
  created_by: string;
  updated_by?: string;
  metadata?: any;
  template?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateContentItemInput {
  type: ContentType;
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  target_roles?: string[];
  target_staff_types?: string[];
  target_teams?: string[];
  is_featured?: boolean;
  is_pinned?: boolean;
  published_at?: Date;
  expires_at?: Date;
  priority?: number;
  featured_image?: string;
  media_gallery?: string[];
  allow_comments?: boolean;
  metadata?: any;
  template?: string;
}

export interface UpdateContentItemInput {
  title?: string;
  slug?: string;
  content?: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  target_roles?: string[];
  target_staff_types?: string[];
  target_teams?: string[];
  is_published?: boolean;
  is_featured?: boolean;
  is_pinned?: boolean;
  published_at?: Date;
  expires_at?: Date;
  priority?: number;
  featured_image?: string;
  media_gallery?: string[];
  allow_comments?: boolean;
  metadata?: any;
  template?: string;
}

export interface ContentItemQueryParams {
  type?: ContentType;
  category?: string;
  is_published?: boolean;
  is_featured?: boolean;
  is_pinned?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

// Announcement specific
export interface Announcement extends ContentItem {
  type: 'announcement';
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  send_notification?: boolean;
}

// FAQ specific
export interface FAQ extends ContentItem {
  type: 'faq';
  question: string;
  answer: string;
  order?: number;
}

// Page specific
export interface Page extends ContentItem {
  type: 'page';
  parent_page_id?: string;
  menu_order?: number;
  show_in_menu?: boolean;
}

// POI (Point of Interest) Types
export interface POI {
  id: string;
  name: string;
  description?: string;
  category: string;
  type: string;
  location: any; // GeoJSON
  address?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  hours?: any;
  contact_info?: {
    phone?: string;
    email?: string;
    website?: string;
  };
  amenities?: string[];
  accessibility?: string[];
  photos?: string[];
  rating?: number;
  review_count?: number;
  is_active: boolean;
  is_featured: boolean;
  visibility: 'public' | 'staff' | 'restricted';
  metadata?: any;
  created_at: Date;
  updated_at: Date;
}

export interface CreatePOIInput {
  name: string;
  description?: string;
  category: string;
  type: string;
  location: any;
  address?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  hours?: any;
  contact_info?: {
    phone?: string;
    email?: string;
    website?: string;
  };
  amenities?: string[];
  accessibility?: string[];
  photos?: string[];
  is_featured?: boolean;
  visibility?: 'public' | 'staff' | 'restricted';
  metadata?: any;
}

export interface UpdatePOIInput {
  name?: string;
  description?: string;
  category?: string;
  type?: string;
  location?: any;
  address?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  hours?: any;
  contact_info?: {
    phone?: string;
    email?: string;
    website?: string;
  };
  amenities?: string[];
  accessibility?: string[];
  photos?: string[];
  is_active?: boolean;
  is_featured?: boolean;
  visibility?: 'public' | 'staff' | 'restricted';
  metadata?: any;
}

export interface POIQueryParams {
  category?: string;
  type?: string;
  is_active?: boolean;
  is_featured?: boolean;
  visibility?: 'public' | 'staff' | 'restricted';
  search?: string;
  limit?: number;
  offset?: number;
}
