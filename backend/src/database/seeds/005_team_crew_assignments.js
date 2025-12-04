/**
 * Seed: Team and Crew Assignments
 * Assigns test users to teams and crews as leads and members
 */

const { v4: uuidv4 } = require('uuid');

// Import IDs from previous seeds
const { TEAM_IDS } = require('./003_teams_and_crews');
const { USER_IDS } = require('./004_test_users');

exports.seed = async function(knex) {
  // Get crew IDs from database
  const crews = await knex('crews').select('id', 'name', 'team_id');
  const crewMap = {};
  crews.forEach(crew => {
    crewMap[crew.name] = crew.id;
  });

  // Clear existing assignments
  await knex('team_members').del();
  await knex('crew_members').del();

  // ===== TEAM MEMBERSHIPS =====
  const teamMembers = [];

  // Security Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SECURITY,
      user_id: USER_IDS.SECURITY_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 10
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SECURITY,
      user_id: USER_IDS.GATE_SECURITY_LEAD,
      role: 'co-lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      seasons_active: 5
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SECURITY,
      user_id: USER_IDS.SECURITY_STAFF_1,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SECURITY,
      user_id: USER_IDS.SECURITY_STAFF_2,
      role: 'member',
      status: 'approved',
      seasons_active: 3
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SECURITY,
      user_id: USER_IDS.SECURITY_STAFF_3,
      role: 'member',
      status: 'approved',
      seasons_active: 1
    }
  );

  // Medical Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MEDICAL,
      user_id: USER_IDS.MEDICAL_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 8
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MEDICAL,
      user_id: USER_IDS.FIRST_AID_LEAD,
      role: 'co-lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      seasons_active: 6
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MEDICAL,
      user_id: USER_IDS.MEDICAL_STAFF_1,
      role: 'member',
      status: 'approved',
      seasons_active: 4
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MEDICAL,
      user_id: USER_IDS.MEDICAL_STAFF_2,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Maintenance Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAINTENANCE,
      user_id: USER_IDS.MAINTENANCE_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 7
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAINTENANCE,
      user_id: USER_IDS.FACILITIES_LEAD,
      role: 'co-lead',
      status: 'approved',
      can_manage_crews: true,
      seasons_active: 4
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAINTENANCE,
      user_id: USER_IDS.GROUNDS_LEAD,
      role: 'co-lead',
      status: 'approved',
      can_manage_crews: true,
      seasons_active: 3
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAINTENANCE,
      user_id: USER_IDS.MAINTENANCE_STAFF_1,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAINTENANCE,
      user_id: USER_IDS.MAINTENANCE_STAFF_2,
      role: 'member',
      status: 'approved',
      seasons_active: 1
    }
  );

  // Info Booth Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.INFO_BOOTH,
      user_id: USER_IDS.INFO_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 5
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.INFO_BOOTH,
      user_id: USER_IDS.MAIN_INFO_LEAD,
      role: 'co-lead',
      status: 'approved',
      can_manage_crews: true,
      seasons_active: 3
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.INFO_BOOTH,
      user_id: USER_IDS.INFO_STAFF_1,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.INFO_BOOTH,
      user_id: USER_IDS.INFO_STAFF_2,
      role: 'member',
      status: 'approved',
      seasons_active: 1
    }
  );

  // Parking Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.PARKING,
      user_id: USER_IDS.PARKING_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 6
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.PARKING,
      user_id: USER_IDS.MAIN_LOT_LEAD,
      role: 'co-lead',
      status: 'approved',
      can_manage_crews: true,
      seasons_active: 4
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.PARKING,
      user_id: USER_IDS.PARKING_STAFF_1,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Recycling Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.RECYCLING,
      user_id: USER_IDS.RECYCLING_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 4
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.RECYCLING,
      user_id: USER_IDS.RECYCLING_STATION_LEAD,
      role: 'co-lead',
      status: 'approved',
      can_manage_crews: true,
      seasons_active: 2
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.RECYCLING,
      user_id: USER_IDS.RECYCLING_STAFF_1,
      role: 'member',
      status: 'approved',
      seasons_active: 1
    }
  );

  // Food Vendors Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.FOOD_VENDORS,
      user_id: USER_IDS.FOOD_VENDOR_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 7
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.FOOD_VENDORS,
      user_id: USER_IDS.FOOD_VENDOR_1,
      role: 'member',
      status: 'approved',
      seasons_active: 5
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.FOOD_VENDORS,
      user_id: USER_IDS.FOOD_VENDOR_2,
      role: 'member',
      status: 'approved',
      seasons_active: 3
    }
  );

  // Craft Vendors Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.CRAFT_VENDORS,
      user_id: USER_IDS.CRAFT_VENDOR_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 6
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.CRAFT_VENDORS,
      user_id: USER_IDS.CRAFT_VENDOR_1,
      role: 'member',
      status: 'approved',
      seasons_active: 4
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.CRAFT_VENDORS,
      user_id: USER_IDS.CRAFT_VENDOR_2,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Service Vendors Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.SERVICE_VENDORS,
      user_id: USER_IDS.SERVICE_VENDOR_1,
      role: 'member',
      status: 'approved',
      seasons_active: 3
    }
  );

  // Main Stage Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAIN_STAGE,
      user_id: USER_IDS.MAIN_STAGE_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 8
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAIN_STAGE,
      user_id: USER_IDS.STAGE_HANDS_LEAD,
      role: 'co-lead',
      status: 'approved',
      can_manage_crews: true,
      seasons_active: 5
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAIN_STAGE,
      user_id: USER_IDS.PERFORMER_1,
      role: 'member',
      status: 'approved',
      seasons_active: 3
    },
    {
      id: uuidv4(),
      team_id: TEAM_IDS.MAIN_STAGE,
      user_id: USER_IDS.PERFORMER_2,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Dance Pavilion Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.DANCE_PAVILION,
      user_id: USER_IDS.DANCE_LEAD,
      role: 'lead',
      status: 'approved',
      can_manage_crews: true,
      can_approve_members: true,
      can_send_team_announcements: true,
      seasons_active: 5
    }
  );

  // Roving Performers Team
  teamMembers.push(
    {
      id: uuidv4(),
      team_id: TEAM_IDS.ROVING_PERFORMERS,
      user_id: USER_IDS.ROVING_PERFORMER_1,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Insert team members
  await knex('team_members').insert(teamMembers);

  // ===== CREW MEMBERSHIPS =====
  const crewMembers = [];

  // Gate Security Alpha Crew
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Gate Security Alpha'],
      user_id: USER_IDS.GATE_SECURITY_LEAD,
      team_id: TEAM_IDS.SECURITY,
      role: 'lead',
      status: 'approved',
      can_manage_members: true,
      can_manage_schedule: true,
      seasons_active: 5
    },
    {
      id: uuidv4(),
      crew_id: crewMap['Gate Security Alpha'],
      user_id: USER_IDS.SECURITY_STAFF_1,
      team_id: TEAM_IDS.SECURITY,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Roaming Security Bravo Crew
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Roaming Security Bravo'],
      user_id: USER_IDS.SECURITY_STAFF_2,
      team_id: TEAM_IDS.SECURITY,
      role: 'member',
      status: 'approved',
      seasons_active: 3
    },
    {
      id: uuidv4(),
      crew_id: crewMap['Roaming Security Bravo'],
      user_id: USER_IDS.SECURITY_STAFF_3,
      team_id: TEAM_IDS.SECURITY,
      role: 'member',
      status: 'approved',
      seasons_active: 1
    }
  );

  // First Aid Station Team
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['First Aid Station Team'],
      user_id: USER_IDS.FIRST_AID_LEAD,
      team_id: TEAM_IDS.MEDICAL,
      role: 'lead',
      status: 'approved',
      can_manage_members: true,
      can_manage_schedule: true,
      seasons_active: 6
    },
    {
      id: uuidv4(),
      crew_id: crewMap['First Aid Station Team'],
      user_id: USER_IDS.MEDICAL_STAFF_1,
      team_id: TEAM_IDS.MEDICAL,
      role: 'member',
      status: 'approved',
      seasons_active: 4
    }
  );

  // Roaming Medics
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Roaming Medics'],
      user_id: USER_IDS.MEDICAL_STAFF_2,
      team_id: TEAM_IDS.MEDICAL,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Facilities Maintenance
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Facilities Maintenance'],
      user_id: USER_IDS.FACILITIES_LEAD,
      team_id: TEAM_IDS.MAINTENANCE,
      role: 'lead',
      status: 'approved',
      can_manage_members: true,
      can_manage_schedule: true,
      seasons_active: 4
    },
    {
      id: uuidv4(),
      crew_id: crewMap['Facilities Maintenance'],
      user_id: USER_IDS.MAINTENANCE_STAFF_1,
      team_id: TEAM_IDS.MAINTENANCE,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Grounds Crew
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Grounds Crew'],
      user_id: USER_IDS.GROUNDS_LEAD,
      team_id: TEAM_IDS.MAINTENANCE,
      role: 'lead',
      status: 'approved',
      can_manage_members: true,
      can_manage_schedule: true,
      seasons_active: 3
    },
    {
      id: uuidv4(),
      crew_id: crewMap['Grounds Crew'],
      user_id: USER_IDS.MAINTENANCE_STAFF_2,
      team_id: TEAM_IDS.MAINTENANCE,
      role: 'member',
      status: 'approved',
      seasons_active: 1
    }
  );

  // Main Info Booth Staff
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Main Info Booth Staff'],
      user_id: USER_IDS.MAIN_INFO_LEAD,
      team_id: TEAM_IDS.INFO_BOOTH,
      role: 'lead',
      status: 'approved',
      can_manage_members: true,
      can_manage_schedule: true,
      seasons_active: 3
    },
    {
      id: uuidv4(),
      crew_id: crewMap['Main Info Booth Staff'],
      user_id: USER_IDS.INFO_STAFF_1,
      team_id: TEAM_IDS.INFO_BOOTH,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Roaming Info Ambassadors
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Roaming Info Ambassadors'],
      user_id: USER_IDS.INFO_STAFF_2,
      team_id: TEAM_IDS.INFO_BOOTH,
      role: 'member',
      status: 'approved',
      seasons_active: 1
    }
  );

  // Main Lot Crew
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Main Lot Crew'],
      user_id: USER_IDS.MAIN_LOT_LEAD,
      team_id: TEAM_IDS.PARKING,
      role: 'lead',
      status: 'approved',
      can_manage_members: true,
      can_manage_schedule: true,
      seasons_active: 4
    },
    {
      id: uuidv4(),
      crew_id: crewMap['Main Lot Crew'],
      user_id: USER_IDS.PARKING_STAFF_1,
      team_id: TEAM_IDS.PARKING,
      role: 'member',
      status: 'approved',
      seasons_active: 2
    }
  );

  // Station Monitors (Recycling)
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Station Monitors'],
      user_id: USER_IDS.RECYCLING_STATION_LEAD,
      team_id: TEAM_IDS.RECYCLING,
      role: 'lead',
      status: 'approved',
      can_manage_members: true,
      can_manage_schedule: true,
      seasons_active: 2
    },
    {
      id: uuidv4(),
      crew_id: crewMap['Station Monitors'],
      user_id: USER_IDS.RECYCLING_STAFF_1,
      team_id: TEAM_IDS.RECYCLING,
      role: 'member',
      status: 'approved',
      seasons_active: 1
    }
  );

  // Stage Hands
  crewMembers.push(
    {
      id: uuidv4(),
      crew_id: crewMap['Stage Hands'],
      user_id: USER_IDS.STAGE_HANDS_LEAD,
      team_id: TEAM_IDS.MAIN_STAGE,
      role: 'lead',
      status: 'approved',
      can_manage_members: true,
      can_manage_schedule: true,
      seasons_active: 5
    },
    {
      id: uuidv4(),
      crew_id: crewMap['Stage Hands'],
      user_id: USER_IDS.PERFORMER_1,
      team_id: TEAM_IDS.MAIN_STAGE,
      role: 'member',
      status: 'approved',
      seasons_active: 3
    }
  );

  // Insert crew members
  await knex('crew_members').insert(crewMembers);

  // Update crew member counts
  for (const crew of crews) {
    const memberCount = await knex('crew_members')
      .where('crew_id', crew.id)
      .count('* as count');

    await knex('crews')
      .where('id', crew.id)
      .update({ current_members: memberCount[0].count });
  }

  // Update team member counts
  for (const teamId of Object.values(TEAM_IDS)) {
    const memberCount = await knex('team_members')
      .where('team_id', teamId)
      .count('* as count');

    await knex('teams')
      .where('id', teamId)
      .update({ total_member_count: memberCount[0].count });
  }

  console.log('✅ Team and crew assignments completed successfully');
  console.log('');
  console.log('📊 Assignment Summary:');
  console.log(`  - ${teamMembers.length} team memberships created`);
  console.log(`  - ${crewMembers.length} crew memberships created`);
  console.log('');
  console.log('🎯 Team Leads assigned:');
  console.log('  - Security: security.lead@ocfair.test');
  console.log('  - Medical: medical.lead@ocfair.test');
  console.log('  - Maintenance: maintenance.lead@ocfair.test');
  console.log('  - Info Services: info.lead@ocfair.test');
  console.log('  - Parking: parking.lead@ocfair.test');
  console.log('  - Food Vendors: food.lead@ocfair.test');
  console.log('  - Main Stage: mainstage.lead@ocfair.test');
  console.log('');
  console.log('👥 Crew Leads assigned:');
  console.log('  - Gate Security: gate.security@ocfair.test');
  console.log('  - First Aid Station: firstaid.lead@ocfair.test');
  console.log('  - Facilities: Part of maintenance.lead');
  console.log('  - Main Info Booth: Part of info.lead');
  console.log('  - Main Parking Lot: Part of parking.lead');
  console.log('  - Stage Hands: Part of mainstage.lead');
};