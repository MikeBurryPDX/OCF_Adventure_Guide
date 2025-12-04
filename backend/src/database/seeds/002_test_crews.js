const { v4: uuidv4 } = require('uuid');

exports.seed = async function(knex) {
  const now = new Date();

  // Get some user IDs to use as leads and members
  const users = await knex('users')
    .select('id', 'email', 'role')
    .whereIn('email', [
      'admin@ocf.test',
      'developer@ocf.test',
      'security.lead@ocf.test',
      'security.staff@ocf.test',
      'vendor.lead@ocf.test',
      'vendor@ocf.test',
      'visitor@ocf.test'
    ]);

  const userMap = {};
  users.forEach(u => {
    userMap[u.email] = u.id;
  });

  // Delete existing test data
  await knex('crew_applications').del();
  await knex('crew_invitations').del();
  await knex('crew_members').del();
  await knex('crews').del();

  // Insert test crews
  const crews = [
    {
      id: uuidv4(),
      name: 'Security Team',
      code: 'SEC',
      description: 'Responsible for maintaining safety and security throughout the fairgrounds',
      category: 'Operations',
      email: 'security@ocf.test',
      phone: '555-0101',
      lead_id: userMap['security.lead@ocf.test'],
      max_members: 100,
      member_count: 3,
      is_active: true,
      is_recruiting: true,
      visibility: 'public',
      requires_approval: true,
      meeting_info: JSON.stringify({
        location: 'Security Office',
        time: 'Daily at 8am',
        notes: 'Mandatory briefings before each shift'
      }),
      requirements: JSON.stringify([
        'Must be 18 or older',
        'Background check required',
        'Physical fitness'
      ]),
      benefits: JSON.stringify([
        'Free camping',
        'Meal vouchers',
        'OCF merchandise'
      ]),
      year_founded: 1985,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      name: 'Medical/White Bird',
      code: 'MED',
      description: 'Providing first aid and medical services to fair attendees and staff',
      category: 'Health & Safety',
      email: 'medical@ocf.test',
      phone: '555-0911',
      lead_id: userMap['admin@ocf.test'],
      max_members: 50,
      member_count: 2,
      is_active: true,
      is_recruiting: true,
      visibility: 'public',
      requires_approval: true,
      meeting_info: JSON.stringify({
        location: 'Medical Tent',
        time: 'Thursdays at 6pm'
      }),
      requirements: JSON.stringify([
        'Medical certification preferred',
        'CPR/First Aid required',
        'Ability to work under pressure'
      ]),
      benefits: JSON.stringify([
        'Free camping',
        'Meal vouchers',
        'Training opportunities'
      ]),
      year_founded: 1970,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      name: 'Vendor Coordination',
      code: 'VEND',
      description: 'Supporting and coordinating all vendor activities and booth management',
      category: 'Vendor Support',
      email: 'vendors@ocf.test',
      phone: '555-0200',
      lead_id: userMap['vendor.lead@ocf.test'],
      max_members: 30,
      member_count: 2,
      is_active: true,
      is_recruiting: false,
      visibility: 'public',
      requires_approval: false,
      meeting_info: JSON.stringify({
        location: 'Vendor HQ',
        time: 'Saturdays at 10am'
      }),
      year_founded: 1975,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      name: 'Entertainment',
      code: 'ENT',
      description: 'Coordinating performers, stages, and entertainment venues',
      category: 'Entertainment',
      email: 'entertainment@ocf.test',
      phone: '555-0300',
      lead_id: userMap['developer@ocf.test'],
      max_members: 75,
      member_count: 1,
      is_active: true,
      is_recruiting: true,
      visibility: 'public',
      requires_approval: true,
      meeting_info: JSON.stringify({
        location: 'Main Stage',
        time: 'Sundays at 2pm'
      }),
      requirements: JSON.stringify([
        'Experience in event production',
        'Good communication skills'
      ]),
      benefits: JSON.stringify([
        'Backstage access',
        'Artist meet & greets',
        'Free camping'
      ]),
      year_founded: 1969,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      name: 'Parking & Traffic',
      code: 'PARK',
      description: 'Managing vehicle flow, parking areas, and traffic control',
      category: 'Operations',
      email: 'parking@ocf.test',
      phone: '555-0400',
      lead_id: userMap['security.lead@ocf.test'],
      max_members: 40,
      member_count: 1,
      is_active: true,
      is_recruiting: true,
      visibility: 'public',
      requires_approval: true,
      year_founded: 1980,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      name: 'Recycling Crew',
      code: 'RECY',
      description: 'Environmental stewardship through waste reduction and recycling programs',
      category: 'Environmental',
      email: 'recycling@ocf.test',
      phone: '555-0500',
      max_members: 60,
      member_count: 0,
      is_active: true,
      is_recruiting: true,
      visibility: 'public',
      requires_approval: false,
      year_founded: 1990,
      created_at: now,
      updated_at: now
    }
  ];

  // Insert crews
  for (const crew of crews) {
    await knex('crews').insert(crew);
  }

  // Create crew members for some crews
  const crewMembers = [
    // Security Team members
    {
      id: uuidv4(),
      crew_id: crews[0].id, // Security
      user_id: userMap['security.lead@ocf.test'],
      role: 'lead',
      status: 'approved',
      joined_at: now,
      can_edit_crew: true,
      can_manage_members: true,
      can_send_announcements: true,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      crew_id: crews[0].id, // Security
      user_id: userMap['security.staff@ocf.test'],
      role: 'member',
      status: 'approved',
      joined_at: now,
      can_edit_crew: false,
      can_manage_members: false,
      can_send_announcements: false,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      crew_id: crews[0].id, // Security
      user_id: userMap['admin@ocf.test'],
      role: 'member',
      status: 'approved',
      joined_at: now,
      can_edit_crew: false,
      can_manage_members: false,
      can_send_announcements: true,
      created_at: now,
      updated_at: now
    },
    // Medical Team members
    {
      id: uuidv4(),
      crew_id: crews[1].id, // Medical
      user_id: userMap['admin@ocf.test'],
      role: 'lead',
      status: 'approved',
      joined_at: now,
      can_edit_crew: true,
      can_manage_members: true,
      can_send_announcements: true,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      crew_id: crews[1].id, // Medical
      user_id: userMap['developer@ocf.test'],
      role: 'member',
      status: 'approved',
      joined_at: now,
      can_edit_crew: false,
      can_manage_members: false,
      can_send_announcements: false,
      created_at: now,
      updated_at: now
    },
    // Vendor Coordination members
    {
      id: uuidv4(),
      crew_id: crews[2].id, // Vendor
      user_id: userMap['vendor.lead@ocf.test'],
      role: 'lead',
      status: 'approved',
      joined_at: now,
      can_edit_crew: true,
      can_manage_members: true,
      can_send_announcements: true,
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      crew_id: crews[2].id, // Vendor
      user_id: userMap['security.staff@ocf.test'],
      role: 'member',
      status: 'approved',
      joined_at: now,
      can_edit_crew: false,
      can_manage_members: false,
      can_send_announcements: false,
      created_at: now,
      updated_at: now
    },
    // Entertainment member
    {
      id: uuidv4(),
      crew_id: crews[3].id, // Entertainment
      user_id: userMap['developer@ocf.test'],
      role: 'lead',
      status: 'approved',
      joined_at: now,
      can_edit_crew: true,
      can_manage_members: true,
      can_send_announcements: true,
      created_at: now,
      updated_at: now
    },
    // Parking member
    {
      id: uuidv4(),
      crew_id: crews[4].id, // Parking
      user_id: userMap['security.lead@ocf.test'],
      role: 'lead',
      status: 'approved',
      joined_at: now,
      can_edit_crew: true,
      can_manage_members: true,
      can_send_announcements: true,
      created_at: now,
      updated_at: now
    }
  ];

  await knex('crew_members').insert(crewMembers);

  // Create some pending applications
  const applications = [
    {
      id: uuidv4(),
      crew_id: crews[0].id, // Security
      user_id: userMap['visitor@ocf.test'],
      message: 'I have 5 years of security experience and would love to help keep the fair safe!',
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      crew_id: crews[1].id, // Medical
      user_id: userMap['visitor@ocf.test'],
      message: 'I am a certified EMT and want to volunteer my skills.',
      answers: JSON.stringify({
        certification: 'EMT-B',
        experience: '3 years'
      }),
      status: 'pending',
      created_at: now,
      updated_at: now
    },
    {
      id: uuidv4(),
      crew_id: crews[3].id, // Entertainment
      user_id: userMap['vendor.lead@ocf.test'],
      message: 'I also play in a band and would like to help coordinate performances.',
      status: 'pending',
      created_at: now,
      updated_at: now
    }
  ];

  await knex('crew_applications').insert(applications);

  console.log('Test crews, members, and applications created successfully!');
};