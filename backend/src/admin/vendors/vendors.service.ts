import db from '../../database/db';
import {
  VendorApplication,
  CreateVendorApplicationInput,
  UpdateVendorApplicationInput,
  ReviewVendorApplicationInput,
  VendorApplicationQueryParams,
  VendorProfile,
  UpdateVendorProfileInput,
  CreateBoothAssignmentInput
} from './vendors.types';

export const vendorsService = {
  // ============================================================================
  // Vendor Applications
  // ============================================================================

  async getAllVendorApplications(params?: VendorApplicationQueryParams): Promise<VendorApplication[]> {
    let query = db('vendor_applications')
      .select('vendor_applications.*', 'users.username', 'users.email as user_email')
      .leftJoin('users', 'vendor_applications.user_id', 'users.id');

    if (params?.status) {
      query = query.where('vendor_applications.status', params.status);
    }

    if (params?.business_type) {
      query = query.where('vendor_applications.business_type', params.business_type);
    }

    if (params?.application_year) {
      query = query.where('vendor_applications.application_year', params.application_year);
    }

    if (params?.user_id) {
      query = query.where('vendor_applications.user_id', params.user_id);
    }

    const limit = params?.limit || 100;
    const offset = params?.offset || 0;

    return query
      .orderBy('vendor_applications.created_at', 'desc')
      .limit(limit)
      .offset(offset);
  },

  async getVendorApplicationById(id: string): Promise<VendorApplication | undefined> {
    return db('vendor_applications')
      .select('vendor_applications.*', 'users.username', 'users.email as user_email')
      .leftJoin('users', 'vendor_applications.user_id', 'users.id')
      .where('vendor_applications.id', id)
      .first();
  },

  async createVendorApplication(data: CreateVendorApplicationInput): Promise<VendorApplication> {
    // Check if user already has a pending application for this year
    const existing = await db('vendor_applications')
      .where('user_id', data.user_id)
      .where('application_year', data.application_year)
      .where('status', 'pending')
      .first();

    if (existing) {
      throw new Error('User already has a pending application for this year');
    }

    const [application] = await db('vendor_applications')
      .insert({
        ...data,
        status: 'pending',
        fee_paid: false,
        previous_fair_participation: data.previous_fair_participation ?? false,
        has_insurance: data.has_insurance ?? false,
        created_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    return application;
  },

  async updateVendorApplication(id: string, data: UpdateVendorApplicationInput): Promise<VendorApplication> {
    const existing = await this.getVendorApplicationById(id);
    if (!existing) {
      throw new Error('Vendor application not found');
    }

    if (existing.status !== 'pending') {
      throw new Error('Cannot update application that has been reviewed');
    }

    const [updated] = await db('vendor_applications')
      .where('id', id)
      .update({
        ...data,
        updated_at: new Date()
      })
      .returning('*');

    return updated;
  },

  async reviewVendorApplication(
    id: string,
    review: ReviewVendorApplicationInput,
    reviewerId: string
  ): Promise<VendorApplication> {
    const existing = await this.getVendorApplicationById(id);
    if (!existing) {
      throw new Error('Vendor application not found');
    }

    if (existing.status !== 'pending') {
      throw new Error('Application has already been reviewed');
    }

    const [updated] = await db('vendor_applications')
      .where('id', id)
      .update({
        status: review.status,
        review_notes: review.review_notes,
        rejection_reason: review.rejection_reason,
        reviewed_by: reviewerId,
        reviewed_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');

    // If approved, create vendor entity or booth assignment
    if (review.status === 'approved') {
      // This could trigger creation of a vendor team or booth assignment
      // Implementation depends on your business logic
    }

    return updated;
  },

  async deleteVendorApplication(id: string): Promise<void> {
    await db('vendor_applications')
      .where('id', id)
      .delete();
  },

  // ============================================================================
  // Vendor Profiles
  // ============================================================================

  async getAllVendorProfiles(params?: { is_active?: boolean; limit?: number; offset?: number }): Promise<VendorProfile[]> {
    let query = db('booths')
      .select('*')
      .whereNotNull('vendor_id');

    if (params?.is_active !== undefined) {
      query = query.where('is_active', params.is_active);
    }

    const limit = params?.limit || 100;
    const offset = params?.offset || 0;

    return query
      .orderBy('name', 'asc')
      .limit(limit)
      .offset(offset);
  },

  async getVendorProfileById(id: string): Promise<VendorProfile | undefined> {
    return db('booths')
      .where('id', id)
      .whereNotNull('vendor_id')
      .first();
  },

  async getVendorProfileByBoothNumber(boothNumber: string): Promise<VendorProfile | undefined> {
    return db('booths')
      .where('booth_number', boothNumber)
      .whereNotNull('vendor_id')
      .first();
  },

  async updateVendorProfile(id: string, data: UpdateVendorProfileInput): Promise<VendorProfile> {
    const existing = await this.getVendorProfileById(id);
    if (!existing) {
      throw new Error('Vendor profile not found');
    }

    const [updated] = await db('booths')
      .where('id', id)
      .update({
        name: data.business_name,
        description: data.description,
        products: data.products,
        operating_hours: data.operating_hours,
        contact_email: data.contact_email,
        contact_phone: data.contact_phone,
        website: data.website,
        social_media: data.social_media,
        logo_url: data.logo_url,
        banner_url: data.banner_url,
        photos: data.photos,
        categories: data.categories,
        tags: data.tags,
        is_active: data.is_active,
        updated_at: new Date()
      })
      .returning('*');

    return updated;
  },

  async deleteVendorProfile(id: string): Promise<void> {
    await db('booths')
      .where('id', id)
      .delete();
  },

  // ============================================================================
  // Booth Assignments
  // ============================================================================

  async assignBoothToVendor(data: CreateBoothAssignmentInput): Promise<any> {
    // Check if booth number already exists
    const existingBooth = await db('booths')
      .where('booth_number', data.booth_number)
      .first();

    if (existingBooth) {
      // Update existing booth
      const [updated] = await db('booths')
        .where('id', existingBooth.id)
        .update({
          vendor_id: data.vendor_id,
          booth_location: data.booth_location || existingBooth.booth_location,
          updated_at: new Date()
        })
        .returning('*');

      return updated;
    } else {
      // Create new booth
      const [created] = await db('booths')
        .insert({
          vendor_id: data.vendor_id,
          booth_number: data.booth_number,
          booth_location: data.booth_location,
          type: 'vendor',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        })
        .returning('*');

      return created;
    }
  },

  async removeBoothAssignment(boothId: string): Promise<void> {
    await db('booths')
      .where('id', boothId)
      .update({
        vendor_id: null,
        updated_at: new Date()
      });
  },

  async getVendorBooths(vendorId: string): Promise<any[]> {
    return db('booths')
      .where('vendor_id', vendorId)
      .select('*')
      .orderBy('booth_number', 'asc');
  },

  // ============================================================================
  // Product Listings
  // ============================================================================

  async getVendorProducts(vendorId: string): Promise<any[]> {
    const booth = await db('booths')
      .where('vendor_id', vendorId)
      .first();

    if (!booth || !booth.products) {
      return [];
    }

    return booth.products;
  },

  async updateVendorProducts(vendorId: string, products: string[]): Promise<void> {
    await db('booths')
      .where('vendor_id', vendorId)
      .update({
        products,
        updated_at: new Date()
      });
  },

  // ============================================================================
  // Statistics
  // ============================================================================

  async getVendorStatistics(): Promise<any> {
    const [
      totalApplications,
      pendingApplications,
      approvedVendors,
      activeBooths,
      revenueResult
    ] = await Promise.all([
      db('vendor_applications').count('* as count').first(),
      db('vendor_applications').where('status', 'pending').count('* as count').first(),
      db('vendor_applications').where('status', 'approved').count('* as count').first(),
      db('booths').whereNotNull('vendor_id').where('is_active', true).count('* as count').first(),
      db('vendor_applications').where('fee_paid', true).sum('application_fee_paid as total').first()
    ]);

    return {
      total_applications: Number(totalApplications?.count || 0),
      pending_applications: Number(pendingApplications?.count || 0),
      approved_vendors: Number(approvedVendors?.count || 0),
      active_booths: Number(activeBooths?.count || 0),
      total_revenue: Number(revenueResult?.total || 0)
    };
  }
};
