// Team Category Types
export interface TeamCategory {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  display_order: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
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

// System Settings Types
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
  created_at: Date;
  updated_at: Date;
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

// Feature Flag Types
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
  start_date?: Date;
  end_date?: Date;
  created_by?: string;
  updated_by?: string;
  created_at: Date;
  updated_at: Date;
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
  start_date?: Date;
  end_date?: Date;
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
  start_date?: Date;
  end_date?: Date;
}

// Query and filter types
export interface SettingsQueryParams {
  category?: SystemSettingCategory;
  is_public?: boolean;
  is_editable?: boolean;
}

export interface FeatureFlagQueryParams {
  is_enabled?: boolean;
  environment?: FeatureFlagEnvironment;
  rollout_strategy?: RolloutStrategy;
}
