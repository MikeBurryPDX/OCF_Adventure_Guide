import db from '../database/db';

export const adminService = {
  // Get all users
  async getAllUsers() {
    const users = await db('users')
      .select(
        'id',
        'username',
        'email',
        'first_name',
        'last_name',
        'display_name',
        'role',
        'staff_type',
        'email_verified',
        'phone',
        'created_at',
        'updated_at'
      )
      .leftJoin(
        db('sessions')
          .select('user_id', db.raw('MAX(created_at) as last_login'))
          .groupBy('user_id')
          .as('last_sessions'),
        'users.id',
        'last_sessions.user_id'
      )
      .select('last_sessions.last_login')
      .orderBy('created_at', 'desc');

    // Get crew memberships for each user
    for (const user of users) {
      const memberships = await db('crew_memberships')
        .where('user_id', user.id)
        .join('crews', 'crew_memberships.crew_id', 'crews.id')
        .select('crews.id', 'crews.name', 'crew_memberships.role', 'crew_memberships.status');

      user.crew_memberships = memberships;
    }

    return users;
  },

  // Get user by ID
  async getUserById(id: string) {
    const user = await db('users')
      .select(
        'id',
        'username',
        'email',
        'first_name',
        'last_name',
        'display_name',
        'role',
        'staff_type',
        'email_verified',
        'phone',
        'created_at',
        'updated_at'
      )
      .where('id', id)
      .first();

    if (user) {
      // Get crew memberships
      const memberships = await db('crew_memberships')
        .where('user_id', user.id)
        .join('crews', 'crew_memberships.crew_id', 'crews.id')
        .select('crews.id', 'crews.name', 'crew_memberships.role', 'crew_memberships.status');

      user.crew_memberships = memberships;
    }

    return user;
  },

  // Update user
  async updateUser(id: string, updates: any) {
    const allowedFields = ['role', 'staff_type', 'email_verified', 'phone', 'display_name'];
    const filteredUpdates: any = {};

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    }

    filteredUpdates.updated_at = new Date();

    await db('users')
      .where('id', id)
      .update(filteredUpdates);

    return this.getUserById(id);
  },

  // Delete user
  async deleteUser(id: string) {
    // Delete related records first
    await db('sessions').where('user_id', id).delete();
    await db('crew_memberships').where('user_id', id).delete();
    await db('approval_requests').where('requester_id', id).delete();

    // Delete the user
    await db('users').where('id', id).delete();
  },

  // Get approval requests
  async getApprovalRequests(status?: string) {
    let query = db('approval_requests')
      .leftJoin('users as requester', 'approval_requests.requester_id', 'requester.id')
      .leftJoin('users as reviewer', 'approval_requests.reviewed_by', 'reviewer.id')
      .select(
        'approval_requests.*',
        db.raw(`
          json_build_object(
            'id', requester.id,
            'username', requester.username,
            'email', requester.email,
            'first_name', requester.first_name,
            'last_name', requester.last_name,
            'display_name', requester.display_name,
            'role', requester.role
          ) as requester
        `),
        db.raw(`
          CASE
            WHEN approval_requests.reviewed_by IS NOT NULL THEN
              json_build_object(
                'id', reviewer.id,
                'username', reviewer.username,
                'email', reviewer.email,
                'display_name', reviewer.display_name
              )
            ELSE NULL
          END as reviewer
        `)
      )
      .orderBy('approval_requests.requested_at', 'desc');

    if (status) {
      query = query.where('approval_requests.status', status);
    }

    return query;
  },

  // Approve request
  async approveRequest(id: string, reviewerId: string) {
    const request = await db('approval_requests')
      .where('id', id)
      .first();

    if (!request) {
      throw new Error('Approval request not found');
    }

    if (request.status !== 'pending') {
      throw new Error('Request has already been processed');
    }

    // Update the request
    await db('approval_requests')
      .where('id', id)
      .update({
        status: 'approved',
        reviewed_at: new Date(),
        reviewed_by: reviewerId
      });

    // Handle the approval based on request type
    if (request.request_type === 'role_upgrade') {
      await db('users')
        .where('id', request.requester_id)
        .update({
          role: request.details.requested_role,
          staff_type: request.details.staff_type,
          updated_at: new Date()
        });
    } else if (request.request_type === 'crew_join') {
      // Check if membership already exists
      const existing = await db('crew_memberships')
        .where({
          user_id: request.requester_id,
          crew_id: request.details.crew_id
        })
        .first();

      if (existing) {
        await db('crew_memberships')
          .where({
            user_id: request.requester_id,
            crew_id: request.details.crew_id
          })
          .update({
            status: 'active',
            joined_at: new Date()
          });
      } else {
        await db('crew_memberships').insert({
          id: db.raw('gen_random_uuid()'),
          user_id: request.requester_id,
          crew_id: request.details.crew_id,
          role: 'member',
          status: 'active',
          joined_at: new Date()
        });
      }
    } else if (request.request_type === 'crew_create') {
      // Create the crew
      const crewId = await db('crews')
        .insert({
          id: db.raw('gen_random_uuid()'),
          name: request.details.crew_name,
          description: request.details.description,
          created_by: request.requester_id,
          created_at: new Date(),
          updated_at: new Date()
        })
        .returning('id');

      // Add the requester as crew lead
      await db('crew_memberships').insert({
        id: db.raw('gen_random_uuid()'),
        user_id: request.requester_id,
        crew_id: crewId[0].id,
        role: 'lead',
        status: 'active',
        joined_at: new Date()
      });
    }

    return db('approval_requests')
      .where('id', id)
      .first();
  },

  // Reject request
  async rejectRequest(id: string, reviewerId: string, reason?: string) {
    const request = await db('approval_requests')
      .where('id', id)
      .first();

    if (!request) {
      throw new Error('Approval request not found');
    }

    if (request.status !== 'pending') {
      throw new Error('Request has already been processed');
    }

    await db('approval_requests')
      .where('id', id)
      .update({
        status: 'rejected',
        reviewed_at: new Date(),
        reviewed_by: reviewerId,
        details: {
          ...request.details,
          rejection_reason: reason
        }
      });

    return db('approval_requests')
      .where('id', id)
      .first();
  },

  // Get system stats
  async getSystemStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      activeToday,
      pendingApprovals,
      totalCrews,
      totalBooths
    ] = await Promise.all([
      db('users').count('* as count').first(),
      db('sessions')
        .where('created_at', '>=', today)
        .countDistinct('user_id as count')
        .first(),
      db('approval_requests')
        .where('status', 'pending')
        .count('* as count')
        .first(),
      db('crews').count('* as count').first(),
      db('booths').count('* as count').first()
    ]);

    return {
      totalUsers: totalUsers?.count || 0,
      activeToday: activeToday?.count || 0,
      pendingApprovals: pendingApprovals?.count || 0,
      totalCrews: totalCrews?.count || 0,
      totalBooths: totalBooths?.count || 0,
      timestamp: new Date()
    };
  },

  // Get audit logs
  async getAuditLogs(filters: {
    userId?: string;
    action?: string;
    startDate?: string;
    endDate?: string;
    limit: number;
    offset: number;
  }) {
    let query = db('audit_logs')
      .leftJoin('users', 'audit_logs.user_id', 'users.id')
      .select(
        'audit_logs.*',
        'users.username',
        'users.email',
        'users.display_name'
      )
      .orderBy('audit_logs.created_at', 'desc')
      .limit(filters.limit)
      .offset(filters.offset);

    if (filters.userId) {
      query = query.where('audit_logs.user_id', filters.userId);
    }

    if (filters.action) {
      query = query.where('audit_logs.action', filters.action);
    }

    if (filters.startDate) {
      query = query.where('audit_logs.created_at', '>=', new Date(filters.startDate));
    }

    if (filters.endDate) {
      query = query.where('audit_logs.created_at', '<=', new Date(filters.endDate));
    }

    return query;
  }
};