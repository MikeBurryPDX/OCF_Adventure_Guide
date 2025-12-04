import db from '../../database/db';
import {
  UserStats,
  UserGrowthData,
  UserActivityData,
  TeamStats,
  CrewStats,
  TeamMembershipData,
  ActivityStats,
  VendorStats,
  ReportDefinition,
  CreateReportDefinitionInput,
  UpdateReportDefinitionInput,
  ReportExecution,
  ExecuteReportInput,
  ReportQueryParams,
  DateRangeParams,
  PaginationParams
} from './reports.types';

export const reportsService = {
  // ============================================================================
  // User Analytics
  // ============================================================================

  async getUserStats(): Promise<UserStats> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    // Total users
    const totalUsersResult = await db('users').count('* as count').first();
    const total_users = Number(totalUsersResult?.count || 0);

    // Users by role
    const roleStats = await db('users')
      .select('role')
      .count('* as count')
      .groupBy('role');
    const users_by_role = roleStats.reduce((acc, row) => {
      acc[row.role] = Number(row.count);
      return acc;
    }, {} as Record<string, number>) as Record<string, number>;

    // Users by staff type
    const staffTypeStats = await db('users')
      .select('staff_type')
      .count('* as count')
      .whereNotNull('staff_type')
      .groupBy('staff_type');
    const users_by_staff_type = staffTypeStats.reduce((acc, row) => {
      acc[row.staff_type] = Number(row.count);
      return acc;
    }, {} as Record<string, number>) as Record<string, number>;

    // Active users
    const activeTodayResult = await db('sessions')
      .where('created_at', '>=', today)
      .countDistinct('user_id as count')
      .first();
    const active_today = Number(activeTodayResult?.count || 0);

    const activeWeekResult = await db('sessions')
      .where('created_at', '>=', weekAgo)
      .countDistinct('user_id as count')
      .first();
    const active_this_week = Number(activeWeekResult?.count || 0);

    const activeMonthResult = await db('sessions')
      .where('created_at', '>=', monthAgo)
      .countDistinct('user_id as count')
      .first();
    const active_this_month = Number(activeMonthResult?.count || 0);

    // New users
    const newTodayResult = await db('users')
      .where('created_at', '>=', today)
      .count('* as count')
      .first();
    const new_users_today = Number(newTodayResult?.count || 0);

    const newWeekResult = await db('users')
      .where('created_at', '>=', weekAgo)
      .count('* as count')
      .first();
    const new_users_this_week = Number(newWeekResult?.count || 0);

    const newMonthResult = await db('users')
      .where('created_at', '>=', monthAgo)
      .count('* as count')
      .first();
    const new_users_this_month = Number(newMonthResult?.count || 0);

    // Email verification
    const verifiedResult = await db('users')
      .where('email_verified', true)
      .count('* as count')
      .first();
    const email_verified_count = Number(verifiedResult?.count || 0);

    return {
      total_users,
      users_by_role,
      users_by_staff_type,
      active_today,
      active_this_week,
      active_this_month,
      new_users_today,
      new_users_this_week,
      new_users_this_month,
      email_verified_count,
      email_verified_percentage: total_users > 0 ? (email_verified_count / total_users) * 100 : 0
    };
  },

  async getUserGrowth(params: DateRangeParams): Promise<UserGrowthData[]> {
    const startDate = params.start_date ? new Date(params.start_date) : (() => {
      const date = new Date();
      date.setMonth(date.getMonth() - 3);
      return date;
    })();

    const endDate = params.end_date ? new Date(params.end_date) : new Date();

    const growthData = await db('users')
      .select(db.raw(`DATE(created_at) as date`))
      .count('* as new_users')
      .where('created_at', '>=', startDate)
      .where('created_at', '<=', endDate)
      .groupBy(db.raw('DATE(created_at)'))
      .orderBy('date', 'asc');

    // Calculate cumulative total
    let cumulativeTotal = 0;
    const result: UserGrowthData[] = [];

    for (const row of growthData) {
      cumulativeTotal += Number(row.new_users);
      result.push({
        date: row.date,
        total_users: cumulativeTotal,
        new_users: Number(row.new_users)
      });
    }

    return result;
  },

  async getUserActivity(params: PaginationParams): Promise<UserActivityData[]> {
    const limit = params.limit || 100;
    const offset = params.offset || 0;

    const users = await db('users')
      .select(
        'users.id as user_id',
        'users.username',
        'users.email',
        'users.role',
        db.raw('MAX(sessions.created_at) as last_login'),
        db.raw('COUNT(DISTINCT sessions.id) as session_count')
      )
      .leftJoin('sessions', 'users.id', 'sessions.user_id')
      .groupBy('users.id', 'users.username', 'users.email', 'users.role')
      .orderBy('last_login', 'desc')
      .limit(limit)
      .offset(offset);

    return users.map(user => ({
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: user.role,
      last_login: user.last_login,
      login_count: Number(user.session_count),
      session_count: Number(user.session_count)
    }));
  },

  // ============================================================================
  // Team/Crew Analytics
  // ============================================================================

  async getTeamStats(): Promise<TeamStats> {
    // Total teams
    const totalTeamsResult = await db('teams').count('* as count').first();
    const total_teams = Number(totalTeamsResult?.count || 0);

    // Teams by type
    const typeStats = await db('teams')
      .select('type')
      .count('* as count')
      .groupBy('type');
    const teams_by_type = typeStats.reduce((acc, row) => {
      acc[row.type] = Number(row.count);
      return acc;
    }, {} as Record<string, number>) as Record<string, number>;

    // Teams by category
    const categoryStats = await db('teams')
      .select('category')
      .count('* as count')
      .whereNotNull('category')
      .groupBy('category');
    const teams_by_category = categoryStats.reduce((acc, row) => {
      acc[row.category] = Number(row.count);
      return acc;
    }, {} as Record<string, number>) as Record<string, number>;

    // Active teams
    const activeResult = await db('teams')
      .where('is_active', true)
      .count('* as count')
      .first();
    const active_teams = Number(activeResult?.count || 0);

    // Recruiting teams
    const recruitingResult = await db('teams')
      .where('is_recruiting', true)
      .count('* as count')
      .first();
    const recruiting_teams = Number(recruitingResult?.count || 0);

    // Team member stats
    const memberStats = await db('teams')
      .sum('total_member_count as total')
      .avg('total_member_count as average')
      .first();

    const total_team_members = Number(memberStats?.total || 0);
    const average_members_per_team = Number(memberStats?.average || 0);

    // Crew stats
    const crewStats = await db('teams')
      .sum('crew_count as total')
      .avg('crew_count as average')
      .first();

    const total_crews = Number(crewStats?.total || 0);
    const average_crews_per_team = Number(crewStats?.average || 0);

    return {
      total_teams,
      teams_by_type,
      teams_by_category,
      active_teams,
      recruiting_teams,
      total_team_members,
      average_members_per_team,
      total_crews,
      average_crews_per_team
    };
  },

  async getCrewStats(): Promise<CrewStats> {
    // Total crews
    const totalCrewsResult = await db('crews').count('* as count').first();
    const total_crews = Number(totalCrewsResult?.count || 0);

    // Crews by team type
    const typeStats = await db('crews')
      .select('teams.type')
      .count('* as count')
      .join('teams', 'crews.team_id', 'teams.id')
      .groupBy('teams.type');
    const crews_by_team_type = typeStats.reduce((acc, row) => {
      acc[row.type] = Number(row.count);
      return acc;
    }, {} as Record<string, number>) as Record<string, number>;

    // Active crews
    const activeResult = await db('crews')
      .where('is_active', true)
      .count('* as count')
      .first();
    const active_crews = Number(activeResult?.count || 0);

    // Recruiting crews
    const recruitingResult = await db('crews')
      .where('is_recruiting', true)
      .count('* as count')
      .first();
    const recruiting_crews = Number(recruitingResult?.count || 0);

    // Crew member stats
    const memberStats = await db('crews')
      .sum('member_count as total')
      .avg('member_count as average')
      .first();

    const total_crew_members = Number(memberStats?.total || 0);
    const average_members_per_crew = Number(memberStats?.average || 0);

    // Crews at capacity
    const atCapacityResult = await db('crews')
      .whereRaw('member_count >= max_members')
      .count('* as count')
      .first();
    const crews_at_capacity = Number(atCapacityResult?.count || 0);

    return {
      total_crews,
      crews_by_team_type,
      active_crews,
      recruiting_crews,
      total_crew_members,
      average_members_per_crew,
      crews_at_capacity
    };
  },

  async getTeamMembershipReport(params: PaginationParams): Promise<TeamMembershipData[]> {
    const limit = params.limit || 100;
    const offset = params.offset || 0;

    return db('teams')
      .select(
        'teams.id as team_id',
        'teams.name as team_name',
        'teams.type as team_type',
        'teams.total_member_count as member_count',
        'teams.crew_count',
        'teams.max_members_per_crew',
        'teams.is_recruiting',
        'teams.created_at'
      )
      .orderBy('member_count', 'desc')
      .limit(limit)
      .offset(offset);
  },

  // ============================================================================
  // Activity Analytics
  // ============================================================================

  async getActivityStats(): Promise<ActivityStats> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    // Login counts
    const todayResult = await db('sessions')
      .where('created_at', '>=', today)
      .count('* as count')
      .first();
    const total_logins_today = Number(todayResult?.count || 0);

    const weekResult = await db('sessions')
      .where('created_at', '>=', weekAgo)
      .count('* as count')
      .first();
    const total_logins_this_week = Number(weekResult?.count || 0);

    const monthResult = await db('sessions')
      .where('created_at', '>=', monthAgo)
      .count('* as count')
      .first();
    const total_logins_this_month = Number(monthResult?.count || 0);

    // Peak activity hour (last 7 days)
    const hourStats = await db('sessions')
      .select(db.raw('EXTRACT(HOUR FROM created_at) as hour'))
      .count('* as count')
      .where('created_at', '>=', weekAgo)
      .groupBy(db.raw('EXTRACT(HOUR FROM created_at)'))
      .orderBy('count', 'desc')
      .first();

    const peak_activity_hour = Number(hourStats?.hour || 12);

    // Peak activity day (last 30 days)
    const dayStats = await db('sessions')
      .select(db.raw('TO_CHAR(created_at, \'Day\') as day'))
      .count('* as count')
      .where('created_at', '>=', monthAgo)
      .groupBy(db.raw('TO_CHAR(created_at, \'Day\')'))
      .orderBy('count', 'desc')
      .first();

    const peak_activity_day = dayStats?.day?.trim() || 'Monday';

    return {
      total_logins_today,
      total_logins_this_week,
      total_logins_this_month,
      peak_activity_hour,
      peak_activity_day
    };
  },

  // ============================================================================
  // Vendor Analytics
  // ============================================================================

  async getVendorStats(): Promise<VendorStats> {
    // Check if vendor_applications table exists
    const tableExists = await db.schema.hasTable('vendor_applications');

    if (!tableExists) {
      // Return default stats if table doesn't exist yet
      return {
        total_vendors: 0,
        vendors_by_type: {},
        pending_applications: 0,
        approved_vendors: 0,
        rejected_applications: 0,
        vendors_with_booths: 0,
        total_vendor_revenue: 0
      };
    }

    // Total vendors
    const totalResult = await db('vendor_applications')
      .count('* as count')
      .first();
    const total_vendors = Number(totalResult?.count || 0);

    // Vendors by type
    const typeStats = await db('vendor_applications')
      .select('business_type')
      .count('* as count')
      .whereNotNull('business_type')
      .groupBy('business_type');
    const vendors_by_type = typeStats.reduce((acc, row) => {
      acc[row.business_type] = Number(row.count);
      return acc;
    }, {} as Record<string, number>) as Record<string, number>;

    // Application status
    const pendingResult = await db('vendor_applications')
      .where('status', 'pending')
      .count('* as count')
      .first();
    const pending_applications = Number(pendingResult?.count || 0);

    const approvedResult = await db('vendor_applications')
      .where('status', 'approved')
      .count('* as count')
      .first();
    const approved_vendors = Number(approvedResult?.count || 0);

    const rejectedResult = await db('vendor_applications')
      .where('status', 'rejected')
      .count('* as count')
      .first();
    const rejected_applications = Number(rejectedResult?.count || 0);

    // Vendors with booths (from booths table)
    const boothsResult = await db('booths')
      .countDistinct('vendor_id as count')
      .whereNotNull('vendor_id')
      .first();
    const vendors_with_booths = Number(boothsResult?.count || 0);

    // Revenue (sum of application fees)
    const revenueResult = await db('vendor_applications')
      .sum('application_fee_paid as total')
      .where('fee_paid', true)
      .first();
    const total_vendor_revenue = Number(revenueResult?.total || 0);

    return {
      total_vendors,
      vendors_by_type,
      pending_applications,
      approved_vendors,
      rejected_applications,
      vendors_with_booths,
      total_vendor_revenue
    };
  },

  // ============================================================================
  // Report Definitions
  // ============================================================================

  async getAllReportDefinitions(params?: ReportQueryParams): Promise<ReportDefinition[]> {
    let query = db('report_definitions').select('*');

    if (params?.category) {
      query = query.where('category', params.category);
    }

    if (params?.is_active !== undefined) {
      query = query.where('is_active', params.is_active);
    }

    if (params?.is_public !== undefined) {
      query = query.where('is_public', params.is_public);
    }

    return query.orderBy('category', 'asc').orderBy('name', 'asc');
  },

  async getReportDefinitionByKey(key: string): Promise<ReportDefinition | undefined> {
    return db('report_definitions')
      .where('key', key)
      .first();
  },

  async createReportDefinition(data: CreateReportDefinitionInput, userId: string): Promise<ReportDefinition> {
    // Validate unique key
    const existing = await this.getReportDefinitionByKey(data.key);
    if (existing) {
      throw new Error('A report with this key already exists');
    }

    const [report] = await db('report_definitions')
      .insert({
        ...data,
        is_public: data.is_public ?? false,
        is_scheduled: data.is_scheduled ?? false,
        is_active: true,
        execution_timeout: data.execution_timeout ?? 30,
        created_by: userId,
        updated_by: userId,
        created_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    return report;
  },

  async updateReportDefinition(key: string, data: UpdateReportDefinitionInput, userId: string): Promise<ReportDefinition> {
    const existing = await this.getReportDefinitionByKey(key);
    if (!existing) {
      throw new Error('Report definition not found');
    }

    const [updated] = await db('report_definitions')
      .where('key', key)
      .update({
        ...data,
        updated_by: userId,
        updated_at: new Date()
      })
      .returning('*');

    return updated;
  },

  async deleteReportDefinition(key: string): Promise<void> {
    await db('report_definitions')
      .where('key', key)
      .delete();
  },

  // ============================================================================
  // Report Execution
  // ============================================================================

  async executeReport(input: ExecuteReportInput, userId?: string): Promise<any> {
    const report = await this.getReportDefinitionByKey(input.report_key);
    if (!report) {
      throw new Error('Report definition not found');
    }

    if (!report.is_active) {
      throw new Error('Report is not active');
    }

    const startTime = Date.now();

    try {
      // Record execution start
      const [execution] = await db('report_executions')
        .insert({
          report_definition_id: report.id,
          executed_by: userId,
          parameters: input.parameters,
          status: 'running',
          output_format: input.output_format || 'json',
          started_at: new Date()
        })
        .returning('*');

      // Execute report based on key (hardcoded for now, can be dynamic later)
      let result: any;
      switch (input.report_key) {
        case 'user_stats':
          result = await this.getUserStats();
          break;
        case 'team_stats':
          result = await this.getTeamStats();
          break;
        case 'crew_stats':
          result = await this.getCrewStats();
          break;
        case 'vendor_stats':
          result = await this.getVendorStats();
          break;
        case 'activity_stats':
          result = await this.getActivityStats();
          break;
        default:
          throw new Error('Report execution not implemented for this report type');
      }

      const executionTime = Date.now() - startTime;

      // Update execution record
      await db('report_executions')
        .where('id', execution.id)
        .update({
          status: 'completed',
          execution_time_ms: executionTime,
          row_count: Array.isArray(result) ? result.length : 1,
          completed_at: new Date()
        });

      return result;
    } catch (error) {
      const executionTime = Date.now() - startTime;

      // Record failure
      await db('report_executions')
        .insert({
          report_definition_id: report.id,
          executed_by: userId,
          parameters: input.parameters,
          status: 'failed',
          execution_time_ms: executionTime,
          error_message: error instanceof Error ? error.message : 'Unknown error',
          output_format: input.output_format || 'json',
          started_at: new Date(),
          completed_at: new Date()
        });

      throw error;
    }
  },

  async getReportExecutions(reportKey: string, params: PaginationParams): Promise<ReportExecution[]> {
    const report = await this.getReportDefinitionByKey(reportKey);
    if (!report) {
      throw new Error('Report definition not found');
    }

    const limit = params.limit || 50;
    const offset = params.offset || 0;

    return db('report_executions')
      .where('report_definition_id', report.id)
      .orderBy('started_at', 'desc')
      .limit(limit)
      .offset(offset);
  }
};
