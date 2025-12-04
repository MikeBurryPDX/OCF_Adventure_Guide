/**
 * Tile Generator Utility
 * Creates sample vector tiles for development and testing
 */

import knex from '../database/db';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);

/**
 * Generate sample booth data with proper geometry
 */
async function generateSampleBooths() {
  const booths: any[] = [];
  const centerLat = 44.05;
  const centerLon = -122.95;
  const fairRadius = 0.01; // Approximately 1km

  const categories = ['crafts', 'food', 'clothing', 'jewelry', 'art', 'music'];
  const foodTypes = ['vegetarian', 'vegan', 'bbq', 'dessert', 'beverages', 'international'];

  for (let i = 0; i < 200; i++) {
    const angle = (i / 200) * Math.PI * 2;
    const radius = Math.random() * fairRadius;
    const lat = centerLat + Math.sin(angle) * radius;
    const lon = centerLon + Math.cos(angle) * radius;

    const isFood = Math.random() > 0.7;
    const category = isFood ? 'food' : categories[Math.floor(Math.random() * categories.length)];

    booths.push({
      name: `${isFood ? 'Food' : 'Vendor'} Booth ${i + 1}`,
      booth_number: `B${String(i + 1).padStart(3, '0')}`,
      category: category,
      subcategory: isFood ? foodTypes[Math.floor(Math.random() * foodTypes.length)] : null,
      description: `Sample ${category} vendor booth`,
      is_food_vendor: isFood,
      is_active: true,
      operating_hours: isFood
        ? { friday: '10:00-22:00', saturday: '10:00-23:00', sunday: '10:00-20:00' }
        : { friday: '10:00-20:00', saturday: '10:00-20:00', sunday: '10:00-18:00' },
      geometry: knex.raw(`ST_SetSRID(ST_MakePoint(?, ?), 4326)`, [lon, lat]),
      created_at: new Date(),
      updated_at: new Date()
    });
  }

  // Insert sample booths
  await knex('booths').insert(booths);
  console.log(`✅ Created ${booths.length} sample booths`);
}

/**
 * Generate sample parking and campsite data
 */
async function generateSampleParkingCampsites() {
  const locations: any[] = [];
  const centerLat = 44.05;
  const centerLon = -122.95;

  // Parking areas (outer ring)
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const lat = centerLat + Math.sin(angle) * 0.015;
    const lon = centerLon + Math.cos(angle) * 0.015;

    // Create polygon for parking area
    const size = 0.001;
    const polygon = `POLYGON((
      ${lon - size} ${lat - size},
      ${lon + size} ${lat - size},
      ${lon + size} ${lat + size},
      ${lon - size} ${lat + size},
      ${lon - size} ${lat - size}
    ))`;

    locations.push({
      location_type: i === 0 ? 'ada_parking' : 'parking',
      name: `Parking Lot ${String.fromCharCode(65 + i)}`, // A, B, C...
      capacity: Math.floor(Math.random() * 100) + 50,
      current_occupancy: 0,
      privacy_level: 'public',
      geometry: knex.raw(`ST_SetSRID(ST_GeomFromText(?), 4326)`, [polygon]),
      created_at: new Date(),
      updated_at: new Date()
    });
  }

  // Campsites (middle ring)
  for (let i = 0; i < 15; i++) {
    const angle = (i / 15) * Math.PI * 2;
    const lat = centerLat + Math.sin(angle) * 0.008;
    const lon = centerLon + Math.cos(angle) * 0.008;

    const types = ['staff_campsite', 'public_campsite', 'vendor_campsite'];
    const type = types[i % 3];

    locations.push({
      location_type: type,
      name: `${type.split('_')[0]} Camp ${i + 1}`,
      capacity: Math.floor(Math.random() * 30) + 10,
      current_occupancy: 0,
      amenities: ['water', 'toilets', i % 2 === 0 ? 'showers' : null].filter(Boolean),
      privacy_level: type === 'staff_campsite' ? 'staff_only' : 'public',
      geometry: knex.raw(`ST_SetSRID(ST_MakePoint(?, ?), 4326)`, [lon, lat]),
      created_at: new Date(),
      updated_at: new Date()
    });
  }

  // Insert sample locations
  await knex('parking_campsites').insert(locations);
  console.log(`✅ Created ${locations.length} sample parking and campsite locations`);
}

/**
 * Generate sample POIs
 */
async function generateSamplePOIs() {
  const pois: any[] = [];
  const centerLat = 44.05;
  const centerLon = -122.95;

  const poiTypes = [
    { category: 'stage', names: ['Main Stage', 'Dance Pavilion', 'Shady Grove', 'Community Village'], icon: 'music' },
    { category: 'restroom', names: ['North Restrooms', 'South Restrooms', 'East Restrooms', 'West Restrooms'], icon: 'restroom' },
    { category: 'medical', names: ['First Aid Station', 'Medical Tent'], icon: 'medical' },
    { category: 'info', names: ['Information Booth', 'Lost & Found'], icon: 'info' },
    { category: 'water', names: ['Water Station North', 'Water Station South'], icon: 'water' },
    { category: 'atm', names: ['ATM Location 1', 'ATM Location 2'], icon: 'atm' }
  ];

  let poiIndex = 0;
  poiTypes.forEach(type => {
    type.names.forEach(name => {
      const angle = (poiIndex / 20) * Math.PI * 2;
      const radius = Math.random() * 0.01;
      const lat = centerLat + Math.sin(angle) * radius;
      const lon = centerLon + Math.cos(angle) * radius;

      pois.push({
        name: name,
        category: type.category,
        subcategory: null,
        description: `${name} location`,
        icon: type.icon,
        is_active: true,
        accessibility_features: type.category === 'restroom' ? ['wheelchair_accessible', 'ada_compliant'] : [],
        operating_hours: type.category === 'stage'
          ? { friday: '12:00-00:00', saturday: '12:00-01:00', sunday: '12:00-22:00' }
          : null,
        geometry: knex.raw(`ST_SetSRID(ST_MakePoint(?, ?), 4326)`, [lon, lat]),
        created_at: new Date(),
        updated_at: new Date()
      });
      poiIndex++;
    });
  });

  // Insert sample POIs
  await knex('pois').insert(pois);
  console.log(`✅ Created ${pois.length} sample POIs`);
}

/**
 * Generate test tile directory structure
 */
async function createTileDirectories() {
  const tileDir = path.join(process.cwd(), 'tiles');

  try {
    await mkdir(tileDir, { recursive: true });
    await mkdir(path.join(tileDir, 'cache'), { recursive: true });

    // Create a sample style JSON file
    const style = {
      version: 8,
      name: 'OCF Test Style',
      sources: {
        'ocf-vector': {
          type: 'vector',
          tiles: ['http://localhost:4000/api/tiles/{layer}/{z}/{x}/{y}.pbf'],
          minzoom: 10,
          maxzoom: 20
        }
      },
      layers: [
        {
          id: 'background',
          type: 'background',
          paint: {
            'background-color': '#f0f0f0'
          }
        }
      ]
    };

    await writeFile(
      path.join(tileDir, 'style.json'),
      JSON.stringify(style, null, 2)
    );

    console.log(`✅ Created tile directories at ${tileDir}`);
  } catch (error) {
    console.error('Error creating tile directories:', error);
  }
}

/**
 * Main function to generate all sample data
 */
export async function generateSampleTileData() {
  console.log('🚀 Starting sample tile data generation...');

  try {
    // Check if data already exists
    const boothCount = await knex('booths').count('* as count').first();
    if (boothCount && Number(boothCount.count) > 0) {
      console.log('⚠️  Sample data already exists. Skipping generation.');
      return;
    }

    // Generate sample data
    await generateSampleBooths();
    await generateSampleParkingCampsites();
    await generateSamplePOIs();
    await createTileDirectories();

    console.log('✅ Sample tile data generation complete!');
  } catch (error) {
    console.error('❌ Error generating sample data:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  generateSampleTileData()
    .then(() => {
      console.log('Done!');
      process.exit(0);
    })
    .catch(error => {
      console.error('Failed:', error);
      process.exit(1);
    });
}