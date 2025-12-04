import db from '../../database/db';
import {
  TeamCategory,
  CreateTeamCategoryInput,
  UpdateTeamCategoryInput,
  SystemSetting,
  CreateSystemSettingInput,
  UpdateSystemSettingInput,
  FeatureFlag,
  CreateFeatureFlagInput,
  UpdateFeatureFlagInput,
  SettingsQueryParams,
  FeatureFlagQueryParams
} from './settings.types';

export const settingsService = {
  // ============================================================================
  // Team Categories
  // ============================================================================

  async getAllTeamCategories(): Promise<TeamCategory[]> {
    return db('team_categories')
      .select('*')
      .orderBy('display_order', 'asc')
      .orderBy('name', 'asc');
  },

  async getTeamCategoryById(id: string): Promise<TeamCategory | undefined> {
    return db('team_categories')
      .where('id', id)
      .first();
  },

  async createTeamCategory(data: CreateTeamCategoryInput): Promise<TeamCategory> {
    // Validate unique name
    const existing = await db('team_categories')
      .where('name', data.name)
      .first();

    if (existing) {
      throw new Error('A category with this name already exists');
    }

    // If no display_order provided, set it to the highest + 1
    if (data.display_order === undefined) {
      const maxOrder = await db('team_categories')
        .max('display_order as max')
        .first();
      data.display_order = (maxOrder?.max || 0) + 1;
    }

    const [category] = await db('team_categories')
      .insert({
        ...data,
        created_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    return category;
  },

  async updateTeamCategory(id: string, data: UpdateTeamCategoryInput): Promise<TeamCategory> {
    const existing = await this.getTeamCategoryById(id);
    if (!existing) {
      throw new Error('Team category not found');
    }

    // If updating name, check for uniqueness
    if (data.name && data.name !== existing.name) {
      const duplicate = await db('team_categories')
        .where('name', data.name)
        .whereNot('id', id)
        .first();

      if (duplicate) {
        throw new Error('A category with this name already exists');
      }
    }

    const [updated] = await db('team_categories')
      .where('id', id)
      .update({
        ...data,
        updated_at: new Date()
      })
      .returning('*');

    return updated;
  },

  async deleteTeamCategory(id: string): Promise<void> {
    // Check if category is in use
    const teamsUsingCategory = await db('teams')
      .where('category_id', id)
      .count('* as count')
      .first();

    if (teamsUsingCategory && Number(teamsUsingCategory.count) > 0) {
      throw new Error('Cannot delete category that is assigned to teams');
    }

    await db('team_categories')
      .where('id', id)
      .delete();
  },

  // ============================================================================
  // System Settings
  // ============================================================================

  async getAllSystemSettings(params?: SettingsQueryParams): Promise<SystemSetting[]> {
    let query = db('system_settings').select('*');

    if (params?.category) {
      query = query.where('category', params.category);
    }

    if (params?.is_public !== undefined) {
      query = query.where('is_public', params.is_public);
    }

    if (params?.is_editable !== undefined) {
      query = query.where('is_editable', params.is_editable);
    }

    return query.orderBy('category', 'asc').orderBy('key', 'asc');
  },

  async getSystemSettingByKey(key: string): Promise<SystemSetting | undefined> {
    return db('system_settings')
      .where('key', key)
      .first();
  },

  async getSystemSettingValue(key: string): Promise<any> {
    const setting = await this.getSystemSettingByKey(key);
    if (!setting) {
      return null;
    }

    // Parse value based on type
    switch (setting.type) {
      case 'boolean':
        return setting.value === 'true' || setting.value === '1';
      case 'number':
        return Number(setting.value);
      case 'json':
        try {
          return JSON.parse(setting.value);
        } catch {
          return setting.value;
        }
      default:
        return setting.value;
    }
  },

  async createSystemSetting(data: CreateSystemSettingInput, userId: string): Promise<SystemSetting> {
    // Validate unique key
    const existing = await this.getSystemSettingByKey(data.key);
    if (existing) {
      throw new Error('A setting with this key already exists');
    }

    // Validate value type
    this.validateSettingValue(data.value, data.type);

    const [setting] = await db('system_settings')
      .insert({
        ...data,
        is_public: data.is_public ?? false,
        is_editable: data.is_editable ?? true,
        updated_by: userId,
        created_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    return setting;
  },

  async updateSystemSetting(key: string, data: UpdateSystemSettingInput, userId: string): Promise<SystemSetting> {
    const existing = await this.getSystemSettingByKey(key);
    if (!existing) {
      throw new Error('System setting not found');
    }

    if (!existing.is_editable) {
      throw new Error('This setting is not editable');
    }

    // Validate value type if value is being updated
    if (data.value !== undefined) {
      const type = data.type || existing.type;
      this.validateSettingValue(data.value, type);
    }

    const [updated] = await db('system_settings')
      .where('key', key)
      .update({
        ...data,
        updated_by: userId,
        updated_at: new Date()
      })
      .returning('*');

    return updated;
  },

  async deleteSystemSetting(key: string): Promise<void> {
    const existing = await this.getSystemSettingByKey(key);
    if (!existing) {
      throw new Error('System setting not found');
    }

    if (!existing.is_editable) {
      throw new Error('This setting cannot be deleted');
    }

    await db('system_settings')
      .where('key', key)
      .delete();
  },

  validateSettingValue(value: string, type: string): void {
    switch (type) {
      case 'boolean':
        if (!['true', 'false', '0', '1'].includes(value.toLowerCase())) {
          throw new Error('Invalid boolean value');
        }
        break;
      case 'number':
        if (isNaN(Number(value))) {
          throw new Error('Invalid number value');
        }
        break;
      case 'json':
        try {
          JSON.parse(value);
        } catch {
          throw new Error('Invalid JSON value');
        }
        break;
    }
  },

  // ============================================================================
  // Feature Flags
  // ============================================================================

  async getAllFeatureFlags(params?: FeatureFlagQueryParams): Promise<FeatureFlag[]> {
    let query = db('feature_flags').select('*');

    if (params?.is_enabled !== undefined) {
      query = query.where('is_enabled', params.is_enabled);
    }

    if (params?.environment) {
      query = query.where(function() {
        this.where('environment', params.environment).orWhere('environment', 'all');
      });
    }

    if (params?.rollout_strategy) {
      query = query.where('rollout_strategy', params.rollout_strategy);
    }

    return query.orderBy('name', 'asc');
  },

  async getFeatureFlagByKey(key: string): Promise<FeatureFlag | undefined> {
    return db('feature_flags')
      .where('key', key)
      .first();
  },

  async isFeatureEnabled(key: string, userId?: string, teamId?: string): Promise<boolean> {
    const flag = await this.getFeatureFlagByKey(key);
    if (!flag) {
      return false; // Feature doesn't exist, default to disabled
    }

    if (!flag.is_enabled) {
      return false;
    }

    // Check environment
    const currentEnv = process.env.NODE_ENV || 'development';
    if (flag.environment !== 'all' && flag.environment !== currentEnv) {
      return false;
    }

    // Check date range
    const now = new Date();
    if (flag.start_date && new Date(flag.start_date) > now) {
      return false;
    }
    if (flag.end_date && new Date(flag.end_date) < now) {
      return false;
    }

    // Check rollout strategy
    switch (flag.rollout_strategy) {
      case 'all':
        return true;

      case 'percentage':
        if (!userId || !flag.rollout_config?.percentage) {
          return false;
        }
        // Use consistent hashing to determine if user is in rollout
        const hash = this.hashCode(userId + flag.key);
        return (hash % 100) < flag.rollout_config.percentage;

      case 'whitelist':
        if (!userId || !flag.rollout_config?.whitelisted_users) {
          return false;
        }
        return flag.rollout_config.whitelisted_users.includes(userId);

      case 'beta':
        if (!teamId || !flag.rollout_config?.beta_teams) {
          return false;
        }
        return flag.rollout_config.beta_teams.includes(teamId);

      default:
        return false;
    }
  },

  hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  },

  async createFeatureFlag(data: CreateFeatureFlagInput, userId: string): Promise<FeatureFlag> {
    // Validate unique key
    const existing = await this.getFeatureFlagByKey(data.key);
    if (existing) {
      throw new Error('A feature flag with this key already exists');
    }

    const [flag] = await db('feature_flags')
      .insert({
        ...data,
        is_enabled: data.is_enabled ?? false,
        rollout_strategy: data.rollout_strategy ?? 'all',
        environment: data.environment ?? 'all',
        created_by: userId,
        updated_by: userId,
        created_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    return flag;
  },

  async updateFeatureFlag(key: string, data: UpdateFeatureFlagInput, userId: string): Promise<FeatureFlag> {
    const existing = await this.getFeatureFlagByKey(key);
    if (!existing) {
      throw new Error('Feature flag not found');
    }

    const [updated] = await db('feature_flags')
      .where('key', key)
      .update({
        ...data,
        updated_by: userId,
        updated_at: new Date()
      })
      .returning('*');

    return updated;
  },

  async deleteFeatureFlag(key: string): Promise<void> {
    await db('feature_flags')
      .where('key', key)
      .delete();
  },

  async toggleFeatureFlag(key: string, userId: string): Promise<FeatureFlag> {
    const flag = await this.getFeatureFlagByKey(key);
    if (!flag) {
      throw new Error('Feature flag not found');
    }

    return this.updateFeatureFlag(key, { is_enabled: !flag.is_enabled }, userId);
  }
};
