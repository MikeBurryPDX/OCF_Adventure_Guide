const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

/**
 * Seed test accounts for development
 * All passwords are set to 'Test123!' for easy testing
 */

exports.seed = async function(knex) {
  // Clear existing test data (be careful in production!)
  await knex('crew_applications').del();
  await knex('crew_members').del();
  await knex('crews').del();
  await knex('sessions').del();
  await knex('users').where('email', 'LIKE', '%@ocf.test').del();

  const passwordHash = await bcrypt.hash('Test123!', 10);
  const now = new Date();

  // Create Crews first
  const crews = [
    {
      id: uuidv4(),
      name: 'External Security',
      code: 'SECURITY',
      description: 'Fair security and safety team',
      category: 'safety',
      max_members: 50,
      member_count: 0,
      is_active: true,
      is_recruiting: true,
      requires_approval: true,
      visibility: 'public',
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      name: 'Sanitation',
      code: 'SANITATION',
      description: 'Keeping the fair clean and green',
      category: 'operations',
      max_members: 30,
      member_count: 0,
      is_active: true,
      is_recruiting: true,
      requires_approval: true,
      visibility: 'public',
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      name: 'Musicians',
      code: 'MUSICIANS',
      description: 'Performers and entertainment crew',
      category: 'entertainment',
      max_members: 100,
      member_count: 0,
      is_active: true,
      is_recruiting: true,
      requires_approval: true,
      visibility: 'public',
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      name: 'Vendors',
      code: 'VENDORS',
      description: 'Fair vendors and booth operators',
      category: 'vendor',
      max_members: 200,
      member_count: 0,
      is_active: true,
      is_recruiting: true,
      requires_approval: true,
      visibility: 'public',
      created_at: now,
      updated_at: now
    }
  ];

  await knex('crews').insert(crews);

  // Create Users
  const users = [
    // 1. Fair Admin (Admin role) - Fully approved
    {
      id: uuidv4(),
      email: 'admin@ocf.test',
      username: 'fairadmin',
      password_hash: passwordHash,
      first_name: 'Fair',
      last_name: 'Admin',
      display_name: 'Fair Admin',
      role: 'admin',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'public',
      contact_visibility: 'staff_only',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 2. Developer (Developer role) - Fully approved
    {
      id: uuidv4(),
      email: 'developer@ocf.test',
      username: 'developer',
      password_hash: passwordHash,
      first_name: 'Dev',
      last_name: 'Eloper',
      display_name: 'Developer',
      role: 'developer',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'public',
      contact_visibility: 'public',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 3. External Security Crew Lead (Visitor with pending Lead request)
    {
      id: uuidv4(),
      email: 'security.lead@ocf.test',
      username: 'securitylead',
      password_hash: passwordHash,
      first_name: 'Security',
      last_name: 'Lead',
      display_name: 'Security Lead',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'crew_only',
      contact_visibility: 'crew_only',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 4. External Security Crew Staff (Visitor with pending Staff request)
    {
      id: uuidv4(),
      email: 'security.staff@ocf.test',
      username: 'securitystaff',
      password_hash: passwordHash,
      first_name: 'Security',
      last_name: 'Staff',
      display_name: 'Security Staff',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'crew_only',
      contact_visibility: 'private',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 5. External Security S.O. (Visitor with pending Staff S.O. request)
    {
      id: uuidv4(),
      email: 'security.so@ocf.test',
      username: 'securityso',
      password_hash: passwordHash,
      first_name: 'Security',
      last_name: 'Officer',
      display_name: 'Security S.O.',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'crew_only',
      contact_visibility: 'private',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 6. Sanitation Crew Lead (Visitor with pending Lead request)
    {
      id: uuidv4(),
      email: 'sanitation.lead@ocf.test',
      username: 'sanitationlead',
      password_hash: passwordHash,
      first_name: 'Sanitation',
      last_name: 'Lead',
      display_name: 'Sanitation Lead',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'crew_only',
      contact_visibility: 'crew_only',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 7. Sanitation Crew Staff (Visitor with pending Staff request)
    {
      id: uuidv4(),
      email: 'sanitation.staff@ocf.test',
      username: 'sanitationstaff',
      password_hash: passwordHash,
      first_name: 'Sanitation',
      last_name: 'Staff',
      display_name: 'Sanitation Staff',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'crew_only',
      contact_visibility: 'private',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 8. Musician Crew Lead (Visitor with pending Lead request)
    {
      id: uuidv4(),
      email: 'musician.lead@ocf.test',
      username: 'musicianlead',
      password_hash: passwordHash,
      first_name: 'Musician',
      last_name: 'Lead',
      display_name: 'Musician Lead',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'crew_only',
      contact_visibility: 'crew_only',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 9. Musician Crew Staff (Visitor with pending Staff request)
    {
      id: uuidv4(),
      email: 'musician.staff@ocf.test',
      username: 'musicianstaff',
      password_hash: passwordHash,
      first_name: 'Musician',
      last_name: 'Staff',
      display_name: 'Musician Staff',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'crew_only',
      contact_visibility: 'private',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 10. Vendor Crew Lead (Visitor with pending Vendor Lead request)
    {
      id: uuidv4(),
      email: 'vendor.lead@ocf.test',
      username: 'vendorlead',
      password_hash: passwordHash,
      first_name: 'Vendor',
      last_name: 'Lead',
      display_name: 'Vendor Lead',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'public',
      contact_visibility: 'public',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 11. Vendor Crew (Visitor with pending Vendor request)
    {
      id: uuidv4(),
      email: 'vendor@ocf.test',
      username: 'vendor',
      password_hash: passwordHash,
      first_name: 'Vendor',
      last_name: 'Member',
      display_name: 'Vendor',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'public',
      contact_visibility: 'public',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    },
    // 12. Regular Visitor (No pending requests)
    {
      id: uuidv4(),
      email: 'visitor@ocf.test',
      username: 'visitor',
      password_hash: passwordHash,
      first_name: 'Regular',
      last_name: 'Visitor',
      display_name: 'Visitor',
      role: 'visitor',
      staff_type: null,
      email_verified: true,
      phone_verified: false,
      two_factor_enabled: false,
      profile_visibility: 'public',
      location_visibility: 'public',
      contact_visibility: 'public',
      searchable: true,
      is_active: true,
      is_banned: false,
      created_at: now,
      updated_at: now
    }
  ];

  await knex('users').insert(users);

  // Get crew and user IDs for relationships
  const securityCrew = crews.find(c => c.name === 'External Security');
  const sanitationCrew = crews.find(c => c.name === 'Sanitation');
  const musiciansCrew = crews.find(c => c.name === 'Musicians');
  const vendorsCrew = crews.find(c => c.name === 'Vendors');

  const securityLead = users.find(u => u.username === 'securitylead');
  const securityStaff = users.find(u => u.username === 'securitystaff');
  const securitySO = users.find(u => u.username === 'securityso');
  const sanitationLead = users.find(u => u.username === 'sanitationlead');
  const sanitationStaff = users.find(u => u.username === 'sanitationstaff');
  const musicianLead = users.find(u => u.username === 'musicianlead');
  const musicianStaff = users.find(u => u.username === 'musicianstaff');
  const vendorLead = users.find(u => u.username === 'vendorlead');
  const vendor = users.find(u => u.username === 'vendor');

  // Create Crew Applications for role elevation
  const crewApplications = [
    // Security Lead - requesting Lead role
    {
      id: uuidv4(),
      user_id: securityLead.id,
      crew_id: securityCrew.id,
      message: 'I would like to serve as the Lead for the External Security crew. I have previous experience as security lead at other events.',
      answers: {
        role: 'lead',
        experience: 'Previous experience as security lead at other events',
        availability: 'Full fair duration',
        skills: 'Leadership, crisis management, team coordination'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    // Security Staff - requesting Staff role
    {
      id: uuidv4(),
      user_id: securityStaff.id,
      crew_id: securityCrew.id,
      message: 'Requesting to join External Security crew as staff member.',
      answers: {
        role: 'member',
        experience: 'Security experience at various events',
        availability: 'Full fair duration'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    // Security S.O. - requesting Staff role with S.O. designation
    {
      id: uuidv4(),
      user_id: securitySO.id,
      crew_id: securityCrew.id,
      message: 'Requesting to join External Security crew as Security Officer.',
      answers: {
        role: 'member',
        designation: 'S.O.',
        experience: 'Security Officer experience',
        availability: 'Full fair duration'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    // Sanitation Lead - requesting Lead role
    {
      id: uuidv4(),
      user_id: sanitationLead.id,
      crew_id: sanitationCrew.id,
      message: 'I would like to serve as Lead for the Sanitation crew.',
      answers: {
        role: 'lead',
        experience: 'Experience in sanitation management',
        availability: 'Full fair duration'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    // Sanitation Staff - requesting Staff role
    {
      id: uuidv4(),
      user_id: sanitationStaff.id,
      crew_id: sanitationCrew.id,
      message: 'Requesting to join Sanitation crew as staff member.',
      answers: {
        role: 'member',
        experience: 'Previous sanitation crew experience',
        availability: 'Full fair duration'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    // Musician Lead - requesting Lead role
    {
      id: uuidv4(),
      user_id: musicianLead.id,
      crew_id: musiciansCrew.id,
      message: 'I would like to serve as Lead for the Musicians crew.',
      answers: {
        role: 'lead',
        experience: 'Band leader and event coordinator',
        availability: 'Full fair duration',
        instrument: 'Guitar, Piano'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    // Musician Staff - requesting Staff role
    {
      id: uuidv4(),
      user_id: musicianStaff.id,
      crew_id: musiciansCrew.id,
      message: 'Requesting to join Musicians crew as performer.',
      answers: {
        role: 'member',
        experience: 'Professional musician',
        availability: 'Full fair duration',
        instrument: 'Drums'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    // Vendor Lead - requesting Lead role
    {
      id: uuidv4(),
      user_id: vendorLead.id,
      crew_id: vendorsCrew.id,
      message: 'I would like to serve as Lead for the Vendors crew.',
      answers: {
        role: 'lead',
        experience: 'Vendor coordination experience',
        availability: 'Full fair duration'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    // Vendor - requesting Staff role as vendor
    {
      id: uuidv4(),
      user_id: vendor.id,
      crew_id: vendorsCrew.id,
      message: 'Requesting vendor status for my booth.',
      answers: {
        role: 'member',
        experience: 'Running vendor booth for 3 years',
        availability: 'Full fair duration',
        booth_type: 'Crafts and Art'
      },
      status: 'pending',
      created_at: now,
      updated_at: now
    }
  ];

  await knex('crew_applications').insert(crewApplications);

  // Note: Crew memberships will be created when applications are approved

  console.log('✅ Test accounts seeded successfully!');
  console.log('\n📝 Login Credentials (all passwords are "Test123!"):');
  console.log('================================');
  console.log('Admin:           admin@ocf.test');
  console.log('Developer:       developer@ocf.test');
  console.log('Security Lead:   security.lead@ocf.test');
  console.log('Security Staff:  security.staff@ocf.test');
  console.log('Security S.O.:   security.so@ocf.test');
  console.log('Sanitation Lead: sanitation.lead@ocf.test');
  console.log('Sanitation Staff: sanitation.staff@ocf.test');
  console.log('Musician Lead:   musician.lead@ocf.test');
  console.log('Musician Staff:  musician.staff@ocf.test');
  console.log('Vendor Lead:     vendor.lead@ocf.test');
  console.log('Vendor:          vendor@ocf.test');
  console.log('Visitor:         visitor@ocf.test');
  console.log('================================\n');
  console.log('🔄 All accounts except Admin and Developer have pending approval requests.');
};