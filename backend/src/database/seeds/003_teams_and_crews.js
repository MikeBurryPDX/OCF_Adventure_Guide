/**
 * Seed: Teams and Crews
 * Creates all the teams and crews for the OCF Adventure Guide
 */

const { v4: uuidv4 } = require('uuid');

// Team IDs (for reference across seeds)
const TEAM_IDS = {
  // Staff Teams
  SECURITY: uuidv4(),
  MEDICAL: uuidv4(),
  FIRE_SAFETY: uuidv4(),
  MAINTENANCE: uuidv4(),
  INFO_BOOTH: uuidv4(),
  PARKING: uuidv4(),
  RECYCLING: uuidv4(),
  WATER_CREW: uuidv4(),

  // Vendor Teams
  FOOD_VENDORS: uuidv4(),
  CRAFT_VENDORS: uuidv4(),
  SERVICE_VENDORS: uuidv4(),

  // Entertainment Teams
  MAIN_STAGE: uuidv4(),
  DANCE_PAVILION: uuidv4(),
  SPOKEN_WORD: uuidv4(),
  ROVING_PERFORMERS: uuidv4()
};

exports.seed = async function(knex) {
  // Clear existing data
  await knex('crew_members').del();
  await knex('crews').del();
  await knex('team_members').del();
  await knex('teams').del();

  // Insert Teams
  await knex('teams').insert([
    // ===== STAFF TEAMS =====
    {
      id: TEAM_IDS.SECURITY,
      name: 'Security Team',
      code: 'SEC',
      description: 'Ensures safety and security throughout the fairgrounds',
      type: 'staff',
      category: 'Safety',
      email: 'security@ocfair.org',
      phone: '541-555-5001',
      max_crews: 8,
      max_members_per_crew: 20,
      is_active: true,
      is_recruiting: true,
      requires_approval: true,
      schedule: JSON.stringify({
        shifts: ['morning', 'afternoon', 'evening', 'night'],
        hours_per_shift: 6
      }),
      locations: JSON.stringify(['Main Gate', 'Dragon Plaza', 'Main Stage', 'Roaming']),
      requirements: JSON.stringify(['18+ years old', 'Background check', 'Conflict resolution training']),
      benefits: JSON.stringify(['Meal tickets', 'Camping space', 'T-shirt', 'Post-fair party']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.MEDICAL,
      name: 'Medical Response Team',
      code: 'MED',
      description: 'Provides first aid and emergency medical services',
      type: 'staff',
      category: 'Medical',
      email: 'medical@ocfair.org',
      phone: '541-555-5002',
      max_crews: 4,
      max_members_per_crew: 15,
      is_active: true,
      is_recruiting: true,
      requires_approval: true,
      schedule: JSON.stringify({
        shifts: ['day', 'night'],
        hours_per_shift: 8
      }),
      locations: JSON.stringify(['First Aid Station', 'Roaming Medics', 'Main Stage']),
      requirements: JSON.stringify(['Current CPR/First Aid cert', 'EMT preferred', 'Physical stamina']),
      benefits: JSON.stringify(['Meal tickets', 'Premium camping', 'Training opportunities']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.FIRE_SAFETY,
      name: 'Fire Safety Crew',
      code: 'FIRE',
      description: 'Fire prevention and emergency response',
      type: 'staff',
      category: 'Safety',
      email: 'firesafety@ocfair.org',
      phone: '541-555-5003',
      max_crews: 3,
      max_members_per_crew: 12,
      is_active: true,
      is_recruiting: false,
      requires_approval: true,
      schedule: JSON.stringify({
        shifts: ['24hr coverage'],
        hours_per_shift: 12
      }),
      locations: JSON.stringify(['Fire Station', 'Camping Areas', 'Performance Venues']),
      requirements: JSON.stringify(['Fire safety training', 'Physical fitness', 'Team player']),
      benefits: JSON.stringify(['Meal tickets', 'Camping', 'Training', 'Equipment']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.MAINTENANCE,
      name: 'Site Maintenance',
      code: 'MAINT',
      description: 'Maintains facilities, structures, and grounds',
      type: 'staff',
      category: 'Operations',
      email: 'maintenance@ocfair.org',
      max_crews: 5,
      max_members_per_crew: 25,
      is_active: true,
      is_recruiting: true,
      requires_approval: false,
      schedule: JSON.stringify({
        shifts: ['morning', 'afternoon'],
        hours_per_shift: 6
      }),
      locations: JSON.stringify(['Maintenance Yard', 'All Areas']),
      requirements: JSON.stringify(['Basic tool skills', 'Physical work ability']),
      benefits: JSON.stringify(['Meal tickets', 'Camping', 'Tools training']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.INFO_BOOTH,
      name: 'Information Services',
      code: 'INFO',
      description: 'Provides information and assistance to visitors',
      type: 'staff',
      category: 'Guest Services',
      email: 'info@ocfair.org',
      max_crews: 3,
      max_members_per_crew: 20,
      is_active: true,
      is_recruiting: true,
      requires_approval: false,
      schedule: JSON.stringify({
        shifts: ['morning', 'afternoon', 'evening'],
        hours_per_shift: 4
      }),
      locations: JSON.stringify(['Main Info Booth', 'Satellite Booths', 'Roaming']),
      requirements: JSON.stringify(['Friendly personality', 'Fair knowledge', 'Communication skills']),
      benefits: JSON.stringify(['Meal tickets', 'Camping', 'Fair swag']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.PARKING,
      name: 'Parking & Traffic',
      code: 'PARK',
      description: 'Manages vehicle parking and traffic flow',
      type: 'staff',
      category: 'Operations',
      email: 'parking@ocfair.org',
      max_crews: 4,
      max_members_per_crew: 30,
      is_active: true,
      is_recruiting: true,
      requires_approval: false,
      schedule: JSON.stringify({
        shifts: ['early_morning', 'morning', 'afternoon', 'evening'],
        hours_per_shift: 5
      }),
      locations: JSON.stringify(['Main Lot', 'Overflow Lot', 'VIP Parking', 'Traffic Control']),
      requirements: JSON.stringify(['Early morning availability', 'Standing for long periods']),
      benefits: JSON.stringify(['Meal tickets', 'Camping', 'Guaranteed parking spot']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.RECYCLING,
      name: 'Recycling & Compost Crew',
      code: 'RECY',
      description: 'Manages waste reduction and recycling programs',
      type: 'staff',
      category: 'Environmental',
      email: 'recycling@ocfair.org',
      max_crews: 6,
      max_members_per_crew: 15,
      is_active: true,
      is_recruiting: true,
      requires_approval: false,
      schedule: JSON.stringify({
        shifts: ['all_day'],
        hours_per_shift: 4
      }),
      locations: JSON.stringify(['Recycling Stations', 'Compost Areas', 'Roaming']),
      requirements: JSON.stringify(['Environmental interest', 'Physical work']),
      benefits: JSON.stringify(['Meal tickets', 'Camping', 'Green team swag']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.WATER_CREW,
      name: 'Water Distribution',
      code: 'WATER',
      description: 'Maintains water stations and hydration services',
      type: 'staff',
      category: 'Operations',
      email: 'water@ocfair.org',
      max_crews: 3,
      max_members_per_crew: 12,
      is_active: true,
      is_recruiting: false,
      requires_approval: false,
      schedule: JSON.stringify({
        shifts: ['continuous'],
        hours_per_shift: 4
      }),
      locations: JSON.stringify(['Water Stations', 'Refill Points']),
      requirements: JSON.stringify(['Reliability', 'Heat tolerance']),
      benefits: JSON.stringify(['Meal tickets', 'Camping', 'Unlimited water']),
      crew_count: 0,
      total_member_count: 0
    },

    // ===== VENDOR TEAMS =====
    {
      id: TEAM_IDS.FOOD_VENDORS,
      name: 'Food Vendors Alliance',
      code: 'FOOD',
      description: 'Coalition of food vendors and food carts',
      type: 'vendor',
      category: 'Food',
      email: 'foodvendors@ocfair.org',
      max_crews: 50,
      max_members_per_crew: 10,
      is_active: true,
      is_recruiting: false,
      requires_approval: true,
      schedule: JSON.stringify({
        vendor_hours: 'varies',
        setup: 'Thursday-Friday',
        breakdown: 'Monday'
      }),
      locations: JSON.stringify(['Food Court', 'Energy Park', 'Various Booths']),
      requirements: JSON.stringify(['Health permit', 'Insurance', 'Vendor license']),
      benefits: JSON.stringify(['Booth space', 'Marketing support']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.CRAFT_VENDORS,
      name: 'Craft Vendors Guild',
      code: 'CRAFT',
      description: 'Artisan crafts and handmade goods vendors',
      type: 'vendor',
      category: 'Crafts',
      email: 'craftvendors@ocfair.org',
      max_crews: 75,
      max_members_per_crew: 8,
      is_active: true,
      is_recruiting: true,
      requires_approval: true,
      schedule: JSON.stringify({
        vendor_hours: 'varies',
        markets: 'daily'
      }),
      locations: JSON.stringify(['Craft Lot', 'Artisan Row', 'Various Booths']),
      requirements: JSON.stringify(['Original work', 'Vendor permit', 'Jury approval']),
      benefits: JSON.stringify(['Booth space', 'Artist community']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.SERVICE_VENDORS,
      name: 'Service Providers Network',
      code: 'SERV',
      description: 'Massage, readings, and other services',
      type: 'vendor',
      category: 'Services',
      email: 'services@ocfair.org',
      max_crews: 30,
      max_members_per_crew: 5,
      is_active: true,
      is_recruiting: false,
      requires_approval: true,
      locations: JSON.stringify(['Healing Arts', 'Service Plaza']),
      requirements: JSON.stringify(['Professional certification', 'Insurance']),
      benefits: JSON.stringify(['Booth space', 'Client referrals']),
      crew_count: 0,
      total_member_count: 0
    },

    // ===== ENTERTAINMENT TEAMS =====
    {
      id: TEAM_IDS.MAIN_STAGE,
      name: 'Main Stage Crew',
      code: 'MAIN',
      description: 'Main stage production and support',
      type: 'entertainment',
      category: 'Performance',
      email: 'mainstage@ocfair.org',
      max_crews: 4,
      max_members_per_crew: 20,
      is_active: true,
      is_recruiting: false,
      requires_approval: true,
      schedule: JSON.stringify({
        shows: 'Friday-Sunday',
        setup: 'Thursday',
        breakdown: 'Monday'
      }),
      locations: JSON.stringify(['Main Stage', 'Backstage', 'Sound Booth']),
      requirements: JSON.stringify(['Stage experience', 'Technical skills preferred']),
      benefits: JSON.stringify(['Backstage access', 'Meal tickets', 'Camping']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.DANCE_PAVILION,
      name: 'Dance Pavilion Team',
      code: 'DANCE',
      description: 'Dance pavilion operations and support',
      type: 'entertainment',
      category: 'Performance',
      email: 'dance@ocfair.org',
      max_crews: 2,
      max_members_per_crew: 15,
      is_active: true,
      is_recruiting: true,
      requires_approval: false,
      schedule: JSON.stringify({
        performances: 'Daily',
        workshops: 'Afternoons'
      }),
      locations: JSON.stringify(['Dance Pavilion', 'Workshop Tent']),
      requirements: JSON.stringify(['Dance interest', 'Crowd management']),
      benefits: JSON.stringify(['Free workshops', 'Meal tickets', 'Camping']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.SPOKEN_WORD,
      name: 'Spoken Word Stage',
      code: 'WORD',
      description: 'Spoken word, poetry, and storytelling',
      type: 'entertainment',
      category: 'Performance',
      email: 'spokenword@ocfair.org',
      max_crews: 1,
      max_members_per_crew: 10,
      is_active: true,
      is_recruiting: true,
      requires_approval: false,
      locations: JSON.stringify(['Spoken Word Dome']),
      requirements: JSON.stringify(['Interest in literature', 'Event support']),
      benefits: JSON.stringify(['Performance opportunities', 'Meal tickets']),
      crew_count: 0,
      total_member_count: 0
    },
    {
      id: TEAM_IDS.ROVING_PERFORMERS,
      name: 'Roving Performers',
      code: 'ROVE',
      description: 'Mobile entertainment throughout the fair',
      type: 'entertainment',
      category: 'Performance',
      email: 'roving@ocfair.org',
      max_crews: 10,
      max_members_per_crew: 5,
      is_active: true,
      is_recruiting: true,
      requires_approval: true,
      schedule: JSON.stringify({
        performances: 'Throughout the day',
        parades: 'Daily at noon'
      }),
      locations: JSON.stringify(['All fairground areas']),
      requirements: JSON.stringify(['Performance skills', 'Costume', 'Stamina']),
      benefits: JSON.stringify(['Performance freedom', 'Tips allowed', 'Meal tickets']),
      crew_count: 0,
      total_member_count: 0
    }
  ]);

  // Insert Crews for each team
  const crews = [];

  // Security Crews
  crews.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SECURITY,
      name: 'Gate Security Alpha',
      description: 'Main entrance security team',
      crew_type: 'stationary',
      max_members: 15,
      is_active: true,
      requires_approval: true,
      shift_info: JSON.stringify({ location: 'Main Gate', shift: 'morning' })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SECURITY,
      name: 'Roaming Security Bravo',
      description: 'Mobile security patrol team',
      crew_type: 'roamer',
      max_members: 20,
      is_active: true,
      requires_approval: true,
      shift_info: JSON.stringify({ areas: ['Dragon Plaza', 'Food Court'], shift: 'afternoon' })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SECURITY,
      name: 'Night Watch Charlie',
      description: 'Overnight security team',
      crew_type: 'roamer',
      max_members: 12,
      is_active: true,
      requires_approval: true,
      shift_info: JSON.stringify({ coverage: 'All areas', shift: 'night' })
    }
  );

  // Medical Crews
  crews.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MEDICAL,
      name: 'First Aid Station Team',
      description: 'Staffs the main first aid station',
      crew_type: 'stationary',
      max_members: 10,
      is_active: true,
      requires_approval: true,
      shift_info: JSON.stringify({ location: 'First Aid Station', shift: 'day' })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MEDICAL,
      name: 'Roaming Medics',
      description: 'Mobile medical response team',
      crew_type: 'roamer',
      max_members: 8,
      is_active: true,
      requires_approval: true,
      shift_info: JSON.stringify({ coverage: 'All areas', response_time: '5 minutes' })
    }
  );

  // Maintenance Crews
  crews.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAINTENANCE,
      name: 'Facilities Maintenance',
      description: 'Maintains buildings and structures',
      crew_type: 'roamer',
      max_members: 20,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ base: 'Maintenance Yard', shift: 'morning' })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAINTENANCE,
      name: 'Grounds Crew',
      description: 'Maintains pathways and grounds',
      crew_type: 'roamer',
      max_members: 25,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ areas: 'All grounds', shift: 'afternoon' })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAINTENANCE,
      name: 'Restroom Maintenance',
      description: 'Maintains and cleans restroom facilities',
      crew_type: 'roamer',
      max_members: 15,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ rotation: 'All restrooms', frequency: 'hourly' })
    }
  );

  // Info Booth Crews
  crews.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.INFO_BOOTH,
      name: 'Main Info Booth Staff',
      description: 'Staffs the main information booth',
      crew_type: 'stationary',
      max_members: 12,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ location: 'Main Info Booth', shifts: ['morning', 'afternoon', 'evening'] })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.INFO_BOOTH,
      name: 'Roaming Info Ambassadors',
      description: 'Mobile information and assistance',
      crew_type: 'roamer',
      max_members: 10,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ coverage: 'High traffic areas' })
    }
  );

  // Parking Crews
  crews.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.PARKING,
      name: 'Main Lot Crew',
      description: 'Manages main parking lot',
      crew_type: 'stationary',
      max_members: 20,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ location: 'Main Lot', capacity: 2000 })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.PARKING,
      name: 'Traffic Control',
      description: 'Manages road traffic flow',
      crew_type: 'stationary',
      max_members: 15,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ locations: ['Entrance roads', 'Intersections'] })
    }
  );

  // Recycling Crews
  crews.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.RECYCLING,
      name: 'Station Monitors',
      description: 'Staffs recycling and compost stations',
      crew_type: 'stationary',
      max_members: 20,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ stations: 15, education: true })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.RECYCLING,
      name: 'Collection Crew',
      description: 'Collects and transports recyclables',
      crew_type: 'roamer',
      max_members: 15,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ rounds: 'Every 2 hours', truck_access: true })
    }
  );

  // Entertainment Crews
  crews.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAIN_STAGE,
      name: 'Stage Hands',
      description: 'Stage setup and breakdown crew',
      crew_type: 'stationary',
      max_members: 15,
      is_active: true,
      requires_approval: true,
      shift_info: JSON.stringify({ location: 'Main Stage', duties: 'Setup/breakdown/changeover' })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAIN_STAGE,
      name: 'Sound & Lights',
      description: 'Technical production crew',
      crew_type: 'stationary',
      max_members: 10,
      is_active: true,
      requires_approval: true,
      shift_info: JSON.stringify({ location: 'Sound Booth', technical: true })
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.DANCE_PAVILION,
      name: 'Dance Floor Crew',
      description: 'Maintains dance pavilion operations',
      crew_type: 'stationary',
      max_members: 10,
      is_active: true,
      requires_approval: false,
      shift_info: JSON.stringify({ location: 'Dance Pavilion', duties: 'Floor management' })
    }
  );

  // Insert all crews
  await knex('crews').insert(crews);

  // Update team counts
  for (const teamId of Object.values(TEAM_IDS)) {
    const crewCount = await knex('crews').where('team_id', teamId).count('* as count');
    await knex('teams')
      .where('id', teamId)
      .update({ crew_count: crewCount[0].count });
  }

  console.log('✅ Teams and Crews seeded successfully');
};

// Export team IDs for use in other seed files
exports.TEAM_IDS = TEAM_IDS;