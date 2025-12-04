/**
 * Seed: Test Users
 * Creates test users with various roles and assigns them to teams/crews
 */

const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// Import team IDs from previous seed
const { TEAM_IDS } = require('./003_teams_and_crews');

// User IDs for reference
const USER_IDS = {
  // Admins
  SUPER_ADMIN: uuidv4(),
  STAFF_ADMIN: uuidv4(),
  VENDOR_ADMIN: uuidv4(),
  ENTERTAINMENT_ADMIN: uuidv4(),

  // Developers
  DEVELOPER: uuidv4(),

  // Team Leads
  SECURITY_LEAD: uuidv4(),
  MEDICAL_LEAD: uuidv4(),
  MAINTENANCE_LEAD: uuidv4(),
  INFO_LEAD: uuidv4(),
  PARKING_LEAD: uuidv4(),
  RECYCLING_LEAD: uuidv4(),
  FOOD_VENDOR_LEAD: uuidv4(),
  CRAFT_VENDOR_LEAD: uuidv4(),
  MAIN_STAGE_LEAD: uuidv4(),
  DANCE_LEAD: uuidv4(),

  // Crew Leads
  GATE_SECURITY_LEAD: uuidv4(),
  ROAMING_SECURITY_LEAD: uuidv4(),
  FIRST_AID_LEAD: uuidv4(),
  FACILITIES_LEAD: uuidv4(),
  GROUNDS_LEAD: uuidv4(),
  MAIN_INFO_LEAD: uuidv4(),
  MAIN_LOT_LEAD: uuidv4(),
  RECYCLING_STATION_LEAD: uuidv4(),
  STAGE_HANDS_LEAD: uuidv4(),

  // Regular Staff Members
  SECURITY_STAFF_1: uuidv4(),
  SECURITY_STAFF_2: uuidv4(),
  SECURITY_STAFF_3: uuidv4(),
  MEDICAL_STAFF_1: uuidv4(),
  MEDICAL_STAFF_2: uuidv4(),
  MAINTENANCE_STAFF_1: uuidv4(),
  MAINTENANCE_STAFF_2: uuidv4(),
  INFO_STAFF_1: uuidv4(),
  INFO_STAFF_2: uuidv4(),
  PARKING_STAFF_1: uuidv4(),
  RECYCLING_STAFF_1: uuidv4(),

  // Vendors
  FOOD_VENDOR_1: uuidv4(),
  FOOD_VENDOR_2: uuidv4(),
  CRAFT_VENDOR_1: uuidv4(),
  CRAFT_VENDOR_2: uuidv4(),
  SERVICE_VENDOR_1: uuidv4(),

  // Entertainers
  PERFORMER_1: uuidv4(),
  PERFORMER_2: uuidv4(),
  ROVING_PERFORMER_1: uuidv4(),

  // Regular Visitors
  VISITOR_1: uuidv4(),
  VISITOR_2: uuidv4(),
  VISITOR_3: uuidv4(),

  // S.O. (Significant Others)
  STAFF_SO_1: uuidv4(),
  VENDOR_SO_1: uuidv4(),
  ENTERTAINER_SO_1: uuidv4()
};

exports.seed = async function(knex) {
  // Hash password for all test users
  const hashedPassword = await bcrypt.hash('Test123!', 10);

  // Create users array
  const users = [
    // ===== ADMIN USERS =====
    {
      id: USER_IDS.SUPER_ADMIN,
      email: 'admin@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'Admin',
      real_name: 'System Administrator',
      role: 'admin',
      staff_type: null,
      is_email_verified: true,
      is_2fa_enabled: true,
      phone: '541-555-0001',
      is_phone_verified: true,
      bio: 'System administrator with full access',
      adventure_level: 100,
      total_points: 99999,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.STAFF_ADMIN,
      email: 'staff.admin@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'StaffAdmin',
      real_name: 'Staff Administrator',
      role: 'staff_admin',
      staff_type: null,
      is_email_verified: true,
      is_2fa_enabled: true,
      phone: '541-555-0002',
      bio: 'Administrator for all staff teams',
      adventure_level: 50,
      total_points: 5000,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.VENDOR_ADMIN,
      email: 'vendor.admin@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'VendorAdmin',
      real_name: 'Vendor Administrator',
      role: 'vendor_admin',
      staff_type: null,
      is_email_verified: true,
      is_2fa_enabled: true,
      phone: '541-555-0003',
      bio: 'Administrator for all vendor teams',
      adventure_level: 45,
      total_points: 4500,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.ENTERTAINMENT_ADMIN,
      email: 'entertainment.admin@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'EntertainmentAdmin',
      real_name: 'Entertainment Administrator',
      role: 'entertainment_admin',
      staff_type: null,
      is_email_verified: true,
      is_2fa_enabled: true,
      phone: '541-555-0004',
      bio: 'Administrator for all entertainment teams',
      adventure_level: 40,
      total_points: 4000,
      created_at: new Date(),
      updated_at: new Date()
    },

    // ===== DEVELOPER =====
    {
      id: USER_IDS.DEVELOPER,
      email: 'developer@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'DevMaster',
      real_name: 'Developer Account',
      role: 'developer',
      staff_type: null,
      is_email_verified: true,
      is_2fa_enabled: true,
      phone: '541-555-0005',
      bio: 'System developer with technical access',
      adventure_level: 99,
      total_points: 9999,
      created_at: new Date(),
      updated_at: new Date()
    },

    // ===== TEAM LEADS =====
    {
      id: USER_IDS.SECURITY_LEAD,
      email: 'security.lead@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'SecurityChief',
      real_name: 'John Security',
      role: 'lead',
      staff_type: 'staff',
      is_email_verified: true,
      is_2fa_enabled: true,
      phone: '541-555-1001',
      bio: 'Head of Security Team - 10 years experience',
      adventure_level: 35,
      total_points: 3500,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.MEDICAL_LEAD,
      email: 'medical.lead@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'MedicalChief',
      real_name: 'Dr. Sarah Medical',
      role: 'lead',
      staff_type: 'staff',
      is_email_verified: true,
      is_2fa_enabled: true,
      phone: '541-555-1002',
      bio: 'Head of Medical Response Team - EMT certified',
      adventure_level: 32,
      total_points: 3200,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.MAINTENANCE_LEAD,
      email: 'maintenance.lead@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'MaintenanceChief',
      real_name: 'Bob Builder',
      role: 'lead',
      staff_type: 'staff',
      is_email_verified: true,
      phone: '541-555-1003',
      bio: 'Head of Site Maintenance',
      adventure_level: 28,
      total_points: 2800,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.INFO_LEAD,
      email: 'info.lead@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'InfoChief',
      real_name: 'Alice Information',
      role: 'lead',
      staff_type: 'staff',
      is_email_verified: true,
      phone: '541-555-1004',
      bio: 'Head of Information Services',
      adventure_level: 25,
      total_points: 2500,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.PARKING_LEAD,
      email: 'parking.lead@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'ParkingChief',
      real_name: 'Mike Parker',
      role: 'lead',
      staff_type: 'staff',
      is_email_verified: true,
      phone: '541-555-1005',
      bio: 'Head of Parking & Traffic',
      adventure_level: 22,
      total_points: 2200,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.FOOD_VENDOR_LEAD,
      email: 'food.lead@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'FoodieChief',
      real_name: 'Chef Gordon',
      role: 'lead',
      staff_type: 'vendor',
      is_email_verified: true,
      phone: '541-555-2001',
      bio: 'Food Vendors Alliance Coordinator',
      adventure_level: 30,
      total_points: 3000,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.MAIN_STAGE_LEAD,
      email: 'mainstage.lead@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'StageManager',
      real_name: 'Rick Roadie',
      role: 'lead',
      staff_type: 'entertainer',
      is_email_verified: true,
      phone: '541-555-3001',
      bio: 'Main Stage Production Manager',
      adventure_level: 27,
      total_points: 2700,
      created_at: new Date(),
      updated_at: new Date()
    },

    // ===== CREW LEADS (subset) =====
    {
      id: USER_IDS.GATE_SECURITY_LEAD,
      email: 'gate.security@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'GateKeeper',
      real_name: 'Tom Gates',
      role: 'staff',
      staff_type: 'staff',
      is_email_verified: true,
      phone: '541-555-1101',
      bio: 'Gate Security Alpha Crew Lead',
      adventure_level: 20,
      total_points: 2000,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.FIRST_AID_LEAD,
      email: 'firstaid.lead@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'FirstAider',
      real_name: 'Nancy Nurse',
      role: 'staff',
      staff_type: 'staff',
      is_email_verified: true,
      phone: '541-555-1201',
      bio: 'First Aid Station Team Lead',
      adventure_level: 18,
      total_points: 1800,
      created_at: new Date(),
      updated_at: new Date()
    },

    // ===== REGULAR STAFF MEMBERS =====
    {
      id: USER_IDS.SECURITY_STAFF_1,
      email: 'security1@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'SecureGuy1',
      real_name: 'David Secure',
      role: 'staff',
      staff_type: 'staff',
      is_email_verified: true,
      bio: 'Security team member',
      adventure_level: 10,
      total_points: 1000,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.SECURITY_STAFF_2,
      email: 'security2@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'SecureGal2',
      real_name: 'Diana Secure',
      role: 'staff',
      staff_type: 'staff',
      is_email_verified: true,
      bio: 'Security team member',
      adventure_level: 12,
      total_points: 1200,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.MEDICAL_STAFF_1,
      email: 'medic1@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'Medic1',
      real_name: 'Mark Medic',
      role: 'staff',
      staff_type: 'staff',
      is_email_verified: true,
      bio: 'Medical team member - EMT certified',
      adventure_level: 15,
      total_points: 1500,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.MAINTENANCE_STAFF_1,
      email: 'maint1@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'FixItFelix',
      real_name: 'Felix Fixer',
      role: 'staff',
      staff_type: 'staff',
      is_email_verified: true,
      bio: 'Maintenance crew member',
      adventure_level: 8,
      total_points: 800,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.INFO_STAFF_1,
      email: 'info1@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'InfoHelper',
      real_name: 'Iris Info',
      role: 'staff',
      staff_type: 'staff',
      is_email_verified: true,
      bio: 'Information booth staff',
      adventure_level: 7,
      total_points: 700,
      created_at: new Date(),
      updated_at: new Date()
    },

    // ===== VENDORS =====
    {
      id: USER_IDS.FOOD_VENDOR_1,
      email: 'pizza@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'PizzaPete',
      real_name: 'Pete Pizza',
      role: 'staff',
      staff_type: 'vendor',
      is_email_verified: true,
      phone: '541-555-2101',
      bio: 'Owner of Pete\'s Perfect Pizza',
      adventure_level: 14,
      total_points: 1400,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.FOOD_VENDOR_2,
      email: 'tacos@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'TacoTina',
      real_name: 'Tina Tacos',
      role: 'staff',
      staff_type: 'vendor',
      is_email_verified: true,
      phone: '541-555-2102',
      bio: 'Owner of Tina\'s Terrific Tacos - Late Night!',
      adventure_level: 16,
      total_points: 1600,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.CRAFT_VENDOR_1,
      email: 'jewelry@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'JewelJane',
      real_name: 'Jane Jeweler',
      role: 'staff',
      staff_type: 'vendor',
      is_email_verified: true,
      bio: 'Handmade jewelry artisan',
      adventure_level: 11,
      total_points: 1100,
      created_at: new Date(),
      updated_at: new Date()
    },

    // ===== ENTERTAINERS =====
    {
      id: USER_IDS.PERFORMER_1,
      email: 'musician@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'MelodyMike',
      real_name: 'Mike Musician',
      role: 'staff',
      staff_type: 'entertainer',
      is_email_verified: true,
      bio: 'Main stage performer - Folk music',
      adventure_level: 19,
      total_points: 1900,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.ROVING_PERFORMER_1,
      email: 'juggler@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'JugglingJoe',
      real_name: 'Joe Juggler',
      role: 'staff',
      staff_type: 'entertainer',
      is_email_verified: true,
      bio: 'Roving juggler and street performer',
      adventure_level: 13,
      total_points: 1300,
      created_at: new Date(),
      updated_at: new Date()
    },

    // ===== REGULAR VISITORS =====
    {
      id: USER_IDS.VISITOR_1,
      email: 'visitor1@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'Explorer1',
      real_name: 'Emma Explorer',
      role: 'visitor',
      staff_type: null,
      is_email_verified: true,
      bio: 'First-time fair visitor, excited to explore!',
      adventure_level: 1,
      total_points: 0,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.VISITOR_2,
      email: 'visitor2@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'Adventurer2',
      real_name: 'Alex Adventurer',
      role: 'visitor',
      staff_type: null,
      is_email_verified: true,
      bio: 'Returning visitor, loves the crafts!',
      adventure_level: 5,
      total_points: 500,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.VISITOR_3,
      email: 'visitor3@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'FairFan3',
      real_name: 'Fiona Fairgoer',
      role: 'visitor',
      staff_type: null,
      is_email_verified: true,
      bio: '5-year fair veteran, knows all the best spots!',
      adventure_level: 9,
      total_points: 900,
      created_at: new Date(),
      updated_at: new Date()
    },

    // ===== SIGNIFICANT OTHERS (S.O.) =====
    {
      id: USER_IDS.STAFF_SO_1,
      email: 'staff.so@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'StaffPartner',
      real_name: 'Sam Partner',
      role: 'visitor',
      staff_type: 'staff_so',
      sponsor_user_id: USER_IDS.SECURITY_STAFF_1,
      is_email_verified: true,
      bio: 'Partner of security staff member',
      adventure_level: 3,
      total_points: 300,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.VENDOR_SO_1,
      email: 'vendor.so@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'VendorPartner',
      real_name: 'Val Partner',
      role: 'visitor',
      staff_type: 'vendor_so',
      sponsor_user_id: USER_IDS.FOOD_VENDOR_1,
      is_email_verified: true,
      bio: 'Partner of food vendor',
      adventure_level: 4,
      total_points: 400,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: USER_IDS.ENTERTAINER_SO_1,
      email: 'entertainer.so@ocfair.test',
      password_hash: hashedPassword,
      fair_name: 'EntertainerPartner',
      real_name: 'Evan Partner',
      role: 'visitor',
      staff_type: 'entertainer_so',
      sponsor_user_id: USER_IDS.PERFORMER_1,
      is_email_verified: true,
      bio: 'Partner of main stage performer',
      adventure_level: 6,
      total_points: 600,
      created_at: new Date(),
      updated_at: new Date()
    }
  ];

  // Map users to correct column names
  const mappedUsers = users.map(user => ({
    id: user.id,
    email: user.email,
    password_hash: user.password_hash,
    first_name: user.real_name?.split(' ')[0],
    last_name: user.real_name?.split(' ').slice(1).join(' '),
    display_name: user.fair_name,
    phone: user.phone,
    role: user.role,
    staff_type: user.staff_type,
    email_verified: user.is_email_verified || false,
    phone_verified: user.is_phone_verified || false,
    two_factor_enabled: user.is_2fa_enabled || false,
    bio: user.bio,
    // Adventure fields
    fair_name: user.fair_name,
    adventure_level: user.adventure_level || 1,
    total_points: user.total_points || 0,
    seasonal_points: 0,
    created_at: user.created_at,
    updated_at: user.updated_at
  }));

  // Insert users
  await knex('users').insert(mappedUsers);

  console.log('✅ Test users created successfully');
  console.log('📧 All test accounts use password: Test123!');
  console.log('');
  console.log('Admin accounts:');
  console.log('  - admin@ocfair.test (Super Admin)');
  console.log('  - staff.admin@ocfair.test (Staff Admin)');
  console.log('  - vendor.admin@ocfair.test (Vendor Admin)');
  console.log('  - entertainment.admin@ocfair.test (Entertainment Admin)');
  console.log('  - developer@ocfair.test (Developer)');
  console.log('');
  console.log('Team Lead accounts:');
  console.log('  - security.lead@ocfair.test');
  console.log('  - medical.lead@ocfair.test');
  console.log('  - food.lead@ocfair.test');
  console.log('  - mainstage.lead@ocfair.test');
  console.log('');
  console.log('Staff accounts:');
  console.log('  - security1@ocfair.test');
  console.log('  - medic1@ocfair.test');
  console.log('  - info1@ocfair.test');
  console.log('');
  console.log('Vendor accounts:');
  console.log('  - pizza@ocfair.test');
  console.log('  - tacos@ocfair.test (Late night vendor)');
  console.log('  - jewelry@ocfair.test');
  console.log('');
  console.log('Visitor accounts:');
  console.log('  - visitor1@ocfair.test (New visitor)');
  console.log('  - visitor2@ocfair.test (Returning visitor)');
  console.log('  - visitor3@ocfair.test (Veteran visitor)');

  // Export user IDs for next seed file
  return { USER_IDS };
};

// Export user IDs for use in other seed files
exports.USER_IDS = USER_IDS;