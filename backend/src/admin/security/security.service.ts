import db from '../../database/db';
import {
  SecurityLog,
  CreateSecurityLogInput,
  SecurityLogQueryParams,
  SecurityIncident,
  CreateSecurityIncidentInput,
  UpdateSecurityIncidentInput,
  SecurityIncidentQueryParams,
  SessionInfo,
  SessionQueryParams,
  SecurityStats
} from './security.types';

export const securityService = {
  // ============================================================================
  // Security Logs
  // ============================================================================

  async createSecurityLog(data: CreateSecurityLogInput): Promise<SecurityLog> {
    const [log] = await db('security_logs')
      .insert({
        ...data,
        severity: data.severity || 'info',
        is_successful: data.is_successful ?? true,
        created_at: new Date()
      })
      .returning('*');

    return log;
  },

  async getSecurityLogs(params: SecurityLogQueryParams): Promise<SecurityLog[]> {
    let query = db('security_logs').select('*');

    if (params.user_id) {
      query = query.where('user_id', params.user_id);
    }

    if (params.event_type) {
      query = query.where('event_type', params.event_type);
    }

    if (params.severity) {
      query = query.where('severity', params.severity);
    }

    if (params.is_successful !== undefined) {
      query = query.where('is_successful', params.is_successful);
    }

    if (params.start_date) {
      query = query.where('created_at', '>=', new Date(params.start_date));
    }

    if (params.end_date) {
      query = query.where('created_at', '<=', new Date(params.end_date));
    }

    const limit = params.limit || 100;
    const offset = params.offset || 0;

    return query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset);
  },

  async getSecurityLogById(id: string): Promise<SecurityLog | undefined> {
    return db('security_logs')
      .where('id', id)
      .first();
  },

  async getUserSecurityHistory(userId: string, limit = 50): Promise<SecurityLog[]> {
    return db('security_logs')
      .where('user_id', userId)
      .orderBy('created_at', 'desc')
      .limit(limit);
  },

  async getFailedLoginsByIp(ipAddress: string, hoursAgo = 24): Promise<number> {
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - hoursAgo);

    const result = await db('security_logs')
      .where('ip_address', ipAddress)
      .where('event_type', 'failed_login')
      .where('created_at', '>=', cutoff)
      .count('* as count')
      .first();

    return Number(result?.count || 0);
  },

  async getSuspiciousIps(threshold = 10): Promise<string[]> {
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - 24);

    const results = await db('security_logs')
      .select('ip_address')
      .count('* as count')
      .where('event_type', 'failed_login')
      .where('created_at', '>=', cutoff)
      .whereNotNull('ip_address')
      .groupBy('ip_address')
      .having('count', '>=', threshold)
      .orderBy('count', 'desc');

    return results.map(r => String(r.ip_address));
  },

  // ============================================================================
  // Security Incidents
  // ============================================================================

  async createSecurityIncident(data: CreateSecurityIncidentInput, reportedBy: string): Promise<SecurityIncident> {
    const [incident] = await db('security_incidents')
      .insert({
        ...data,
        status: 'open',
        reported_by: reportedBy,
        detected_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    // Log the incident creation
    await this.createSecurityLog({
      user_id: reportedBy,
      event_type: 'suspicious_activity',
      severity: data.severity === 'critical' ? 'critical' : 'warning',
      metadata: {
        incident_id: incident.id,
        incident_type: data.incident_type
      },
      is_successful: true
    });

    return incident;
  },

  async getSecurityIncidents(params: SecurityIncidentQueryParams): Promise<SecurityIncident[]> {
    let query = db('security_incidents').select('*');

    if (params.status) {
      query = query.where('status', params.status);
    }

    if (params.severity) {
      query = query.where('severity', params.severity);
    }

    if (params.incident_type) {
      query = query.where('incident_type', params.incident_type);
    }

    if (params.affected_user_id) {
      query = query.where('affected_user_id', params.affected_user_id);
    }

    if (params.assigned_to) {
      query = query.where('assigned_to', params.assigned_to);
    }

    if (params.start_date) {
      query = query.where('detected_at', '>=', new Date(params.start_date));
    }

    if (params.end_date) {
      query = query.where('detected_at', '<=', new Date(params.end_date));
    }

    const limit = params.limit || 100;
    const offset = params.offset || 0;

    return query
      .orderBy('detected_at', 'desc')
      .limit(limit)
      .offset(offset);
  },

  async getSecurityIncidentById(id: string): Promise<SecurityIncident | undefined> {
    return db('security_incidents')
      .where('id', id)
      .first();
  },

  async updateSecurityIncident(
    id: string,
    data: UpdateSecurityIncidentInput,
    updatedBy: string
  ): Promise<SecurityIncident> {
    const existing = await this.getSecurityIncidentById(id);
    if (!existing) {
      throw new Error('Security incident not found');
    }

    // If resolving, set resolved_at
    if (data.status === 'resolved' && !data.resolved_at) {
      data.resolved_at = new Date();
    }

    const [updated] = await db('security_incidents')
      .where('id', id)
      .update({
        ...data,
        updated_at: new Date()
      })
      .returning('*');

    // Log the update
    await this.createSecurityLog({
      user_id: updatedBy,
      event_type: 'suspicious_activity',
      severity: 'info',
      metadata: {
        incident_id: id,
        action: 'incident_updated',
        previous_status: existing.status,
        new_status: data.status
      },
      is_successful: true
    });

    return updated;
  },

  async assignSecurityIncident(id: string, assignedTo: string, assignedBy: string): Promise<SecurityIncident> {
    return this.updateSecurityIncident(
      id,
      {
        assigned_to: assignedTo,
        status: 'investigating'
      },
      assignedBy
    );
  },

  async resolveSecurityIncident(
    id: string,
    resolution: { notes?: string; actions_taken?: any },
    resolvedBy: string
  ): Promise<SecurityIncident> {
    return this.updateSecurityIncident(
      id,
      {
        status: 'resolved',
        notes: resolution.notes,
        actions_taken: resolution.actions_taken,
        resolved_at: new Date()
      },
      resolvedBy
    );
  },

  async deleteSecurityIncident(id: string): Promise<void> {
    await db('security_incidents')
      .where('id', id)
      .delete();
  },

  // ============================================================================
  // Session Management
  // ============================================================================

  async getActiveSessions(params: SessionQueryParams): Promise<SessionInfo[]> {
    let query = db('sessions')
      .select(
        'sessions.id',
        'sessions.user_id',
        'sessions.ip_address',
        'sessions.user_agent',
        'sessions.created_at',
        'sessions.expires_at',
        'users.username',
        'users.email'
      )
      .join('users', 'sessions.user_id', 'users.id');

    if (params.user_id) {
      query = query.where('sessions.user_id', params.user_id);
    }

    if (params.is_active !== undefined && params.is_active) {
      query = query.where('sessions.expires_at', '>', new Date());
    }

    const limit = params.limit || 100;
    const offset = params.offset || 0;

    const sessions = await query
      .orderBy('sessions.created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return sessions.map(session => ({
      id: session.id,
      user_id: session.user_id,
      username: session.username,
      email: session.email,
      ip_address: session.ip_address,
      user_agent: session.user_agent,
      device_type: this.detectDeviceType(session.user_agent),
      created_at: session.created_at,
      expires_at: session.expires_at,
      last_activity: session.created_at
    }));
  },

  async revokeSession(sessionId: string, revokedBy: string): Promise<void> {
    const session = await db('sessions')
      .where('id', sessionId)
      .first();

    if (!session) {
      throw new Error('Session not found');
    }

    await db('sessions')
      .where('id', sessionId)
      .delete();

    // Log the revocation
    await this.createSecurityLog({
      user_id: revokedBy,
      event_type: 'logout',
      severity: 'info',
      metadata: {
        action: 'session_revoked',
        revoked_session_id: sessionId,
        revoked_user_id: session.user_id
      },
      is_successful: true
    });
  },

  async revokeAllUserSessions(userId: string, revokedBy: string): Promise<number> {
    const count = await db('sessions')
      .where('user_id', userId)
      .delete();

    // Log the revocation
    await this.createSecurityLog({
      user_id: revokedBy,
      event_type: 'logout',
      severity: 'warning',
      metadata: {
        action: 'all_sessions_revoked',
        affected_user_id: userId,
        session_count: count
      },
      is_successful: true
    });

    return count;
  },

  detectDeviceType(userAgent?: string): 'mobile' | 'desktop' | 'tablet' | 'unknown' {
    if (!userAgent) return 'unknown';

    const ua = userAgent.toLowerCase();

    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
      return 'tablet';
    }
    if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
      return 'mobile';
    }
    return 'desktop';
  },

  // ============================================================================
  // Security Statistics
  // ============================================================================

  async getSecurityStats(): Promise<SecurityStats> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Failed logins
    const failedTodayResult = await db('security_logs')
      .where('event_type', 'failed_login')
      .where('created_at', '>=', today)
      .count('* as count')
      .first();
    const total_failed_logins_today = Number(failedTodayResult?.count || 0);

    const failedWeekResult = await db('security_logs')
      .where('event_type', 'failed_login')
      .where('created_at', '>=', weekAgo)
      .count('* as count')
      .first();
    const total_failed_logins_this_week = Number(failedWeekResult?.count || 0);

    const uniqueFailedResult = await db('security_logs')
      .where('event_type', 'failed_login')
      .where('created_at', '>=', weekAgo)
      .countDistinct('user_id as count')
      .first();
    const unique_users_with_failed_logins = Number(uniqueFailedResult?.count || 0);

    // Incidents
    const openIncidentsResult = await db('security_incidents')
      .where('status', 'open')
      .orWhere('status', 'investigating')
      .count('* as count')
      .first();
    const open_incidents = Number(openIncidentsResult?.count || 0);

    const criticalIncidentsResult = await db('security_incidents')
      .where('severity', 'critical')
      .where('status', '!=', 'closed')
      .count('* as count')
      .first();
    const critical_incidents = Number(criticalIncidentsResult?.count || 0);

    // Locked accounts
    const lockedAccountsResult = await db('users')
      .where('is_suspended', true)
      .count('* as count')
      .first();
    const locked_accounts = Number(lockedAccountsResult?.count || 0);

    // Active sessions
    const activeSessionsResult = await db('sessions')
      .where('expires_at', '>', new Date())
      .count('* as count')
      .first();
    const active_sessions = Number(activeSessionsResult?.count || 0);

    // Suspicious IPs
    const suspicious_ips = await this.getSuspiciousIps(10);

    // Recent critical events
    const recent_critical_events = await db('security_logs')
      .where('severity', 'critical')
      .where('created_at', '>=', weekAgo)
      .orderBy('created_at', 'desc')
      .limit(10);

    return {
      total_failed_logins_today,
      total_failed_logins_this_week,
      unique_users_with_failed_logins,
      open_incidents,
      critical_incidents,
      locked_accounts,
      active_sessions,
      suspicious_ips,
      recent_critical_events
    };
  },

  // ============================================================================
  // Account Security Actions
  // ============================================================================

  async lockUserAccount(userId: string, reason: string, lockedBy: string): Promise<void> {
    await db('users')
      .where('id', userId)
      .update({
        is_suspended: true,
        suspended_at: new Date(),
        suspended_by: lockedBy,
        suspension_reason: reason
      });

    // Revoke all sessions
    await this.revokeAllUserSessions(userId, lockedBy);

    // Log the action
    await this.createSecurityLog({
      user_id: lockedBy,
      event_type: 'account_locked',
      severity: 'warning',
      metadata: {
        affected_user_id: userId,
        reason
      },
      is_successful: true
    });
  },

  async unlockUserAccount(userId: string, unlockedBy: string): Promise<void> {
    await db('users')
      .where('id', userId)
      .update({
        is_suspended: false,
        suspended_at: null,
        suspended_by: null,
        suspension_reason: null
      });

    // Log the action
    await this.createSecurityLog({
      user_id: unlockedBy,
      event_type: 'account_unlocked',
      severity: 'info',
      metadata: {
        affected_user_id: userId
      },
      is_successful: true
    });
  },

  async resetUserPassword(userId: string, resetBy: string): Promise<void> {
    // In a real implementation, this would trigger a password reset email
    // For now, we just log the action

    await this.createSecurityLog({
      user_id: resetBy,
      event_type: 'password_reset_request',
      severity: 'info',
      metadata: {
        affected_user_id: userId,
        initiated_by_admin: true
      },
      is_successful: true
    });
  }
};
