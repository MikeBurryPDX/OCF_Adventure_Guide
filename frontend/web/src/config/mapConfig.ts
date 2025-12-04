// OCF Map Configuration
// Based on ERD-004: Map Layer & Engine Architecture

export const OCF_BOUNDS = {
  // Oregon Country Fair expanded boundaries with additional coverage for proper map display
  // Extended: 3+ miles west, 1 mile east, 0.5 mile south for better satellite/street coverage
  center: [-123.3796, 44.0596] as [number, number],
  bounds: [
    [-123.45, 44.047],   // Southwest (extended west and south for full coverage)
    [-123.35, 44.070]    // Northeast (extended east for Territorial Hwy area)
  ] as [[number, number], [number, number]],
  defaultZoom: 14,
  minZoom: 10,
  maxZoom: 20
};

// Map Styles for different base layers
export const MAP_STYLES: Record<string, any> = {
  // OpenStreetMap (default for development)
  osm: {
    version: 8 as const,
    name: 'OCF OpenStreetMap',
    sources: {
      'osm-tiles': {
        type: 'raster',
        tiles: [
          'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
          'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
          'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png'
        ],
        tileSize: 256,
        attribution: '© OpenStreetMap contributors'
      },
      'ocf-fairgrounds': {
        type: 'geojson',
        data: '/src/data/ocf-fairgrounds.geojson'
      }
    },
    layers: [
      {
        id: 'osm-tiles-layer',
        type: 'raster',
        source: 'osm-tiles',
        minzoom: 0,
        maxzoom: 22
      },
      // OCF fairgrounds boundary fill
      {
        id: 'ocf-fairgrounds-fill',
        type: 'fill',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'fairgrounds'],
        paint: {
          'fill-color': '#4CAF50',
          'fill-opacity': 0.1,
          'fill-outline-color': '#2E7D32'
        }
      },
      // OCF fairgrounds boundary line
      {
        id: 'ocf-fairgrounds-boundary',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'fairgrounds'],
        paint: {
          'line-color': '#2E7D32',
          'line-width': 3,
          'line-dasharray': [2, 1]
        }
      },
      // Parking areas
      {
        id: 'ocf-parking-fill',
        type: 'fill',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'parking'],
        paint: {
          'fill-color': '#FFC107',
          'fill-opacity': 0.3
        }
      },
      // Long Tom River
      {
        id: 'ocf-river',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'natural_feature'],
        paint: {
          'line-color': '#2196F3',
          'line-width': 4,
          'line-opacity': 0.7
        }
      },
      // Entrance points
      {
        id: 'ocf-entrance',
        type: 'circle',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'entrance'],
        paint: {
          'circle-radius': 8,
          'circle-color': '#FF5722',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF'
        }
      },
      // Paths (Sun Path, Phun Way, Breeze Way)
      {
        id: 'ocf-paths',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'path'],
        paint: {
          'line-color': '#8B4513',
          'line-width': 3,
          'line-dasharray': [1, 1],
          'line-opacity': 0.8
        }
      },
      // Landmarks (meadows, bridges, etc.)
      {
        id: 'ocf-landmark-fill',
        type: 'fill',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'landmark'],
        paint: {
          'fill-color': '#90EE90',
          'fill-opacity': 0.2
        }
      },
      {
        id: 'ocf-landmark-points',
        type: 'circle',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'landmark'],
        paint: {
          'circle-radius': 6,
          'circle-color': '#228B22',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF'
        }
      }
    ]
  },

  // Satellite view (using public satellite tiles)
  satellite: {
    version: 8 as const,
    name: 'OCF Satellite',
    sources: {
      'satellite-tiles': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        ],
        tileSize: 256,
        attribution: '© Esri'
      },
      'ocf-fairgrounds': {
        type: 'geojson',
        data: '/src/data/ocf-fairgrounds.geojson'
      }
    },
    layers: [
      {
        id: 'satellite-tiles-layer',
        type: 'raster',
        source: 'satellite-tiles',
        minzoom: 0,
        maxzoom: 22
      },
      // OCF fairgrounds boundary on satellite
      {
        id: 'ocf-fairgrounds-boundary',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'fairgrounds'],
        paint: {
          'line-color': '#FFEB3B',
          'line-width': 3,
          'line-dasharray': [2, 1]
        }
      },
      // Parking areas on satellite
      {
        id: 'ocf-parking-boundary',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'parking'],
        paint: {
          'line-color': '#FFC107',
          'line-width': 2
        }
      },
      // River on satellite
      {
        id: 'ocf-river',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'natural_feature'],
        paint: {
          'line-color': '#03A9F4',
          'line-width': 4,
          'line-opacity': 0.8
        }
      },
      // Entrance on satellite
      {
        id: 'ocf-entrance',
        type: 'circle',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'entrance'],
        paint: {
          'circle-radius': 8,
          'circle-color': '#FF5722',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF'
        }
      },
      // Paths on satellite
      {
        id: 'ocf-paths',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'path'],
        paint: {
          'line-color': '#FFEB3B',
          'line-width': 3,
          'line-dasharray': [2, 1],
          'line-opacity': 0.9
        }
      },
      // Landmarks on satellite
      {
        id: 'ocf-landmark-fill',
        type: 'fill',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'landmark'],
        paint: {
          'fill-color': '#7FFF00',
          'fill-opacity': 0.15
        }
      },
      {
        id: 'ocf-landmark-points',
        type: 'circle',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'landmark'],
        paint: {
          'circle-radius': 6,
          'circle-color': '#7FFF00',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF'
        }
      }
    ]
  },

  // Terrain/Topographic view
  terrain: {
    version: 8 as const,
    name: 'OCF Terrain',
    sources: {
      'terrain-tiles': {
        type: 'raster',
        tiles: [
          'https://tile.opentopomap.org/{z}/{x}/{y}.png'
        ],
        tileSize: 256,
        attribution: '© OpenTopoMap'
      },
      'ocf-fairgrounds': {
        type: 'geojson',
        data: '/src/data/ocf-fairgrounds.geojson'
      }
    },
    layers: [
      {
        id: 'terrain-tiles-layer',
        type: 'raster',
        source: 'terrain-tiles',
        minzoom: 0,
        maxzoom: 22
      },
      // OCF fairgrounds layers on terrain
      {
        id: 'ocf-fairgrounds-fill',
        type: 'fill',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'fairgrounds'],
        paint: {
          'fill-color': '#4CAF50',
          'fill-opacity': 0.1,
          'fill-outline-color': '#2E7D32'
        }
      },
      {
        id: 'ocf-fairgrounds-boundary',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'fairgrounds'],
        paint: {
          'line-color': '#2E7D32',
          'line-width': 3,
          'line-dasharray': [2, 1]
        }
      },
      {
        id: 'ocf-parking-fill',
        type: 'fill',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'parking'],
        paint: {
          'fill-color': '#FFC107',
          'fill-opacity': 0.3
        }
      },
      {
        id: 'ocf-river',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'natural_feature'],
        paint: {
          'line-color': '#2196F3',
          'line-width': 4,
          'line-opacity': 0.7
        }
      },
      {
        id: 'ocf-entrance',
        type: 'circle',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'entrance'],
        paint: {
          'circle-radius': 8,
          'circle-color': '#FF5722',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF'
        }
      },
      // Paths on terrain
      {
        id: 'ocf-paths',
        type: 'line',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'path'],
        paint: {
          'line-color': '#8B4513',
          'line-width': 3,
          'line-dasharray': [1, 1],
          'line-opacity': 0.8
        }
      },
      // Landmarks on terrain
      {
        id: 'ocf-landmark-fill',
        type: 'fill',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'landmark'],
        paint: {
          'fill-color': '#90EE90',
          'fill-opacity': 0.2
        }
      },
      {
        id: 'ocf-landmark-points',
        type: 'circle',
        source: 'ocf-fairgrounds',
        filter: ['==', ['get', 'type'], 'landmark'],
        paint: {
          'circle-radius': 6,
          'circle-color': '#228B22',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF'
        }
      }
    ]
  }
};

// Layer definitions based on ERD-005
export const LAYER_DEFINITIONS = {
  // Base Maps (mutually exclusive)
  baseMaps: [
    { id: 'terrain', name: 'Terrain', default: true },
    { id: 'satellite', name: 'Satellite' },
    { id: 'emergency', name: 'Emergency Routes' }
  ],

  // Public Overlays
  publicOverlays: [
    {
      id: 'fairgrounds-boundary',
      name: 'Fairgrounds Boundary',
      icon: '🎪',
      minZoom: 12,
      defaultVisible: true
    },
    {
      id: 'trails',
      name: 'Walking Trails',
      icon: '🚶',
      minZoom: 14,
      defaultVisible: true
    },
    {
      id: 'vendor-booths',
      name: 'Vendor Booths',
      icon: '🏪',
      minZoom: 15,
      defaultVisible: true
    },
    {
      id: 'food-vendors',
      name: 'Food Vendors',
      icon: '🍔',
      minZoom: 15,
      defaultVisible: true
    },
    {
      id: 'stages',
      name: 'Performance Stages',
      icon: '🎭',
      minZoom: 14,
      defaultVisible: true
    },
    {
      id: 'parking',
      name: 'Parking Areas',
      icon: '🅿️',
      minZoom: 13,
      defaultVisible: true
    },
    {
      id: 'restrooms',
      name: 'Restrooms',
      icon: '🚻',
      minZoom: 15,
      defaultVisible: true
    },
    {
      id: 'first-aid',
      name: 'First Aid Stations',
      icon: '🏥',
      minZoom: 14,
      defaultVisible: true
    }
  ],

  // Restricted Overlays (role-based)
  restrictedOverlays: [
    {
      id: 'staff-campsites',
      name: 'Staff Campsites',
      icon: '⛺',
      minZoom: 15,
      requiredRole: 'staff',
      defaultVisible: false
    },
    {
      id: 'security-points',
      name: 'Security Posts',
      icon: '👮',
      minZoom: 15,
      requiredRole: 'staff',
      defaultVisible: false
    },
    {
      id: 'medical-stations',
      name: 'Medical Stations',
      icon: '🚑',
      minZoom: 14,
      requiredRole: 'staff',
      defaultVisible: false
    },
    {
      id: 'staff-parking',
      name: 'Staff Parking',
      icon: '🚗',
      minZoom: 13,
      requiredRole: 'staff',
      defaultVisible: false
    }
  ],

  // Private Overlays (user-specific)
  privateOverlays: [
    {
      id: 'my-parking',
      name: 'My Parking Spot',
      icon: '📍',
      minZoom: 15,
      defaultVisible: true
    },
    {
      id: 'my-waypoints',
      name: 'My Saved Locations',
      icon: '⭐',
      minZoom: 14,
      defaultVisible: true
    },
    {
      id: 'friends-locations',
      name: 'Friends',
      icon: '👥',
      minZoom: 14,
      defaultVisible: false
    }
  ]
};

// Icon mapping for POI types
export const POI_ICONS: Record<string, string> = {
  restroom: '🚻',
  'first-aid': '🏥',
  medical: '🚑',
  security: '👮',
  information: 'ℹ️',
  atm: '💵',
  water: '💧',
  stage: '🎭',
  'lost-found': '📦',
  charging: '🔌'
};

// Vendor booth categories - Based on actual OCF categories
export const VENDOR_CATEGORIES: Record<string, { icon: string; color: string }> = {
  // Food category
  food: { icon: '🍔', color: '#FF6B6B' },

  // Artisan categories from vendor_categories.txt
  accessories: { icon: '👜', color: '#9C27B0' },
  baskets: { icon: '🧺', color: '#8D6E63' },
  'beaded-jewelry': { icon: '📿', color: '#E91E63' },
  'body-art': { icon: '🎨', color: '#FF5722' },
  'body-care': { icon: '🧴', color: '#4CAF50' },
  'candles-lanterns-lamps': { icon: '🕯️', color: '#FFC107' },
  'ceramics-pottery': { icon: '🏺', color: '#795548' },
  'clothing-hats': { icon: '👕', color: '#3F51B5' },
  'drawing-graphic-design': { icon: '✏️', color: '#607D8B' },
  'esoteric-arts': { icon: '🔮', color: '#9C27B0' },
  'fiber-arts': { icon: '🧶', color: '#00BCD4' },
  forgework: { icon: '🔨', color: '#757575' },
  furniture: { icon: '🪑', color: '#8D6E63' },
  glasswork: { icon: '🥃', color: '#00ACC1' },
  'home-garden': { icon: '🏡', color: '#4CAF50' },
  leatherwork: { icon: '🎒', color: '#6D4C41' },
  massage: { icon: '💆', color: '#7986CB' },
  'metalsmithing-jewelry': { icon: '💍', color: '#9E9E9E' },
  'musical-instruments': { icon: '🎸', color: '#FF9800' },
  painting: { icon: '🎨', color: '#F44336' },
  photography: { icon: '📷', color: '#424242' },
  'rocks-crystals': { icon: '💎', color: '#AB47BC' },
  sculpture: { icon: '🗿', color: '#78909C' },
  toys: { icon: '🧸', color: '#EC407A' },
  whimsy: { icon: '🎭', color: '#FDD835' },
  woodworking: { icon: '🪵', color: '#6D4C41' },

  // General categories
  info: { icon: 'ℹ️', color: '#FFD93D' },
  other: { icon: '📦', color: '#B4B4B4' }
};

// Actual OCF vendor data from food_vendors_and_booth_numbers.txt
// Coordinates realigned to match actual fairgrounds topology (shifted SE to correct NW offset)
export const SAMPLE_VENDORS = [
  // OCF Food Vendors (actual data) - aligned with Strawberry Lane, East 13th, Sesame Street
  {
    id: 'afghani-kabab',
    name: 'Afghani Sheesh Kabab and Cuisine',
    category: 'food',
    booth_number: 'L64',
    coordinates: [-123.3701, 44.0570],
    description: 'Authentic Afghan kababs and cuisine',
    hours: '11am-9pm',
    tags: ['afghan', 'kabab', 'middle eastern']
  },
  {
    id: 'azure-ocean',
    name: "Azure Ocean's Killa Dilla",
    category: 'food',
    booth_number: '679',
    coordinates: [-123.3691, 44.0562],
    description: 'Gourmet quesadillas',
    hours: '11am-8pm',
    tags: ['quesadilla', 'mexican']
  },
  {
    id: 'bangkok-grill',
    name: 'Bangkok Grill',
    category: 'food',
    booth_number: 'X28',
    coordinates: [-123.3706, 44.0595],
    description: 'Thai street food and grilled specialties',
    hours: '11am-9pm',
    tags: ['thai', 'asian', 'grill']
  },
  {
    id: 'blazing-salads',
    name: 'Blazing Salads',
    category: 'food',
    booth_number: '329',
    coordinates: [-123.3688, 44.0589],
    description: 'Fresh organic salads and healthy options',
    hours: '10am-8pm',
    tags: ['salads', 'healthy', 'vegetarian', 'organic']
  },
  {
    id: 'blintz-booth',
    name: 'Blintz Booth',
    category: 'food',
    booth_number: '131',
    coordinates: [-123.3684, 44.0565],
    description: 'Traditional and creative blintzes',
    hours: '9am-7pm',
    tags: ['blintzes', 'breakfast', 'dessert']
  },
  {
    id: 'brew-dr',
    name: 'Brew Dr. Kombucha',
    category: 'food',
    booth_number: 'F19',
    coordinates: [-123.3698, 44.0560],
    description: 'Organic kombucha on tap',
    hours: '10am-8pm',
    tags: ['kombucha', 'drinks', 'organic', 'probiotic']
  },
  {
    id: 'cafe-26',
    name: 'Cafe 26',
    category: 'food',
    booth_number: '320',
    coordinates: [-123.3686, 44.0566],
    description: 'Coffee and cafe fare',
    hours: '7am-7pm',
    tags: ['coffee', 'cafe', 'breakfast']
  },
  {
    id: 'cafe-lafayette',
    name: 'Cafe Lafayette: "Cajun Cuisine"',
    category: 'food',
    booth_number: 'X24',
    coordinates: [-123.3708, 44.0593],
    description: 'Authentic Cajun and Creole dishes',
    hours: '11am-9pm',
    tags: ['cajun', 'creole', 'southern']
  },
  {
    id: 'cafe-mam',
    name: 'Café Mam',
    category: 'food',
    booth_number: '196',
    coordinates: [-123.3681, 44.0564],
    description: 'Fair trade organic coffee',
    hours: '7am-8pm',
    tags: ['coffee', 'fair trade', 'organic']
  },
  {
    id: 'cafe-mundo',
    name: 'Cafe Mundo',
    category: 'food',
    booth_number: '174',
    coordinates: [-123.3683, 44.0563],
    description: 'International fusion cuisine',
    hours: '11am-8pm',
    tags: ['fusion', 'international']
  },
  {
    id: 'captain-durazno',
    name: "Captain Durazno's Galley",
    category: 'food',
    booth_number: '254',
    coordinates: [-123.3689, 44.0567],
    description: 'Seafood and maritime specialties',
    hours: '11am-8pm',
    tags: ['seafood', 'fish']
  },
  {
    id: 'casablanca',
    name: 'Casablanca',
    category: 'food',
    booth_number: 'M52',
    coordinates: [-123.3704, 44.0538],
    description: 'Moroccan and Mediterranean cuisine',
    hours: '11am-9pm',
    tags: ['moroccan', 'mediterranean', 'middle eastern']
  },
  {
    id: 'cheezy-wheezys',
    name: "Cheezy Wheezy's",
    category: 'food',
    booth_number: '32',
    coordinates: [-123.3676, 44.0561],
    description: 'Grilled cheese sandwiches and comfort food',
    hours: '11am-8pm',
    tags: ['grilled cheese', 'sandwiches', 'comfort food']
  },
  {
    id: 'claytons-candies',
    name: "Clayton's Candies",
    category: 'food',
    booth_number: 'F01',
    coordinates: [-123.3696, 44.0535],
    description: 'Handmade candies and sweets',
    hours: '10am-8pm',
    tags: ['candy', 'dessert', 'sweets']
  },
  {
    id: 'corn-cart',
    name: 'Corn Cart',
    category: 'food',
    booth_number: 'F14',
    coordinates: [-123.3697, 44.0537],
    description: 'Roasted corn on the cob',
    hours: '11am-8pm',
    tags: ['corn', 'snacks', 'vegetarian']
  },
  {
    id: 'dans-burgers',
    name: "Dan's Original Burgers",
    category: 'food',
    booth_number: '53',
    coordinates: [-123.3678, 44.0562],
    description: 'Classic burgers and fries',
    hours: '11am-9pm',
    tags: ['burgers', 'american', 'grill']
  },
  {
    id: 'deep-sea-delight',
    name: 'Deep Sea Delight',
    category: 'food',
    booth_number: 'M47',
    coordinates: [-123.3703, 44.0537],
    description: 'Seafood specialties',
    hours: '11am-8pm',
    tags: ['seafood', 'fish']
  },
  {
    id: 'dessert-oasis',
    name: 'Dessert Oasis',
    category: 'food',
    booth_number: 'F07',
    coordinates: [-123.3697, 44.0536],
    description: 'Variety of desserts and treats',
    hours: '10am-9pm',
    tags: ['dessert', 'sweets', 'pastries']
  },
  {
    id: 'divine-balance',
    name: 'Divine Balance Fruit Salad',
    category: 'food',
    booth_number: '235',
    coordinates: [-123.3687, 44.0566],
    description: 'Fresh fruit salads and smoothies',
    hours: '10am-7pm',
    tags: ['fruit', 'healthy', 'salads', 'smoothies']
  },
  {
    id: 'dump-city',
    name: 'Dump City Dumplings',
    category: 'food',
    booth_number: 'F12',
    coordinates: [-123.3697, 44.0538],
    description: 'Handmade dumplings and dim sum',
    hours: '11am-8pm',
    tags: ['dumplings', 'chinese', 'dim sum']
  },

  // More OCF Food Vendors (continued)
  {
    id: 'edible-improv',
    name: 'Edible Improv',
    category: 'food',
    booth_number: 'X32',
    coordinates: [-123.3710, 44.0596],
    description: 'Creative and improvisational cuisine',
    hours: '11am-8pm',
    tags: ['creative', 'fusion']
  },
  {
    id: 'el-burrito',
    name: 'El Burrito Shop',
    category: 'food',
    booth_number: '282',
    coordinates: [-123.3690, 44.0569],
    description: 'Authentic Mexican burritos',
    hours: '11am-9pm',
    tags: ['mexican', 'burritos']
  },
  {
    id: 'elegant-elephant',
    name: 'Elegant Elephant',
    category: 'food',
    booth_number: 'L91',
    coordinates: [-123.3702, 44.0592],
    description: 'Thai and Indian fusion',
    hours: '11am-8pm',
    tags: ['thai', 'indian', 'fusion']
  },
  {
    id: 'fresh-oj',
    name: 'Fresh Squeezed Organic O.J',
    category: 'food',
    booth_number: 'F08',
    coordinates: [-123.3697, 44.0536],
    description: 'Fresh squeezed organic orange juice',
    hours: '9am-7pm',
    tags: ['juice', 'organic', 'drinks']
  },
  {
    id: 'genesis-juice',
    name: 'Genesis Juice',
    category: 'food',
    booth_number: 'F06',
    coordinates: [-123.3696, 44.0536],
    description: 'Fresh juices and smoothies',
    hours: '9am-7pm',
    tags: ['juice', 'smoothies', 'healthy']
  },
  {
    id: 'get-fried',
    name: 'Get Fried',
    category: 'food',
    booth_number: '327',
    coordinates: [-123.3687, 44.0567],
    description: 'Fried foods and fair favorites',
    hours: '11am-9pm',
    tags: ['fried', 'fair food']
  },
  {
    id: 'go-giddy-pops',
    name: 'Go Giddy Pops',
    category: 'food',
    booth_number: 'F16',
    coordinates: [-123.3698, 44.0539],
    description: 'Gourmet popsicles',
    hours: '10am-8pm',
    tags: ['popsicles', 'dessert', 'frozen']
  },
  {
    id: 'golden-avatar',
    name: 'Golden Avatar',
    category: 'food',
    booth_number: 'L87',
    coordinates: [-123.3702, 44.0591],
    description: 'Vegetarian Indian cuisine',
    hours: '11am-8pm',
    tags: ['indian', 'vegetarian']
  },
  {
    id: 'great-falafel',
    name: 'Great Falafel',
    category: 'food',
    booth_number: '310',
    coordinates: [-123.3686, 44.0566],
    description: 'Mediterranean falafel and more',
    hours: '11am-8pm',
    tags: ['falafel', 'mediterranean', 'middle eastern']
  },
  {
    id: 'hemp-house',
    name: 'Hemp House Grille',
    category: 'food',
    booth_number: '400',
    coordinates: [-123.3692, 44.0570],
    description: 'Hemp-infused cuisine',
    hours: '11am-8pm',
    tags: ['hemp', 'healthy']
  },
  {
    id: 'herbal-junction',
    name: 'Herbal Junction',
    category: 'food',
    booth_number: 'X25',
    coordinates: [-123.3709, 44.0594],
    description: 'Herbal teas and elixirs',
    hours: '10am-8pm',
    tags: ['tea', 'herbal', 'drinks']
  },
  {
    id: 'india-house',
    name: 'India House',
    category: 'food',
    booth_number: '126',
    coordinates: [-123.3682, 44.0564],
    description: 'Authentic Indian cuisine',
    hours: '11am-9pm',
    tags: ['indian', 'curry', 'naan']
  },
  {
    id: 'kundaris-pizza',
    name: "Kundari's Pizza",
    category: 'food',
    booth_number: '211',
    coordinates: [-123.3685, 44.0565],
    description: 'Wood-fired pizza',
    hours: '11am-9pm',
    tags: ['pizza', 'italian']
  },
  {
    id: 'la-familia',
    name: 'La Familia Mexican Foods',
    category: 'food',
    booth_number: 'M45',
    coordinates: [-123.3703, 44.0537],
    description: 'Family-style Mexican cuisine',
    hours: '11am-9pm',
    tags: ['mexican', 'tacos', 'family']
  },
  {
    id: 'lovin-oven',
    name: 'Lovin Oven Calzoni',
    category: 'food',
    booth_number: '772',
    coordinates: [-123.3694, 44.0564],
    description: 'Handmade calzones',
    hours: '11am-8pm',
    tags: ['calzone', 'italian', 'pizza']
  },
  {
    id: 'main-stage-smoothies',
    name: 'Main Stage Smoothies',
    category: 'food',
    booth_number: '252',
    coordinates: [-123.3688, 44.0567],
    description: 'Fresh fruit smoothies',
    hours: '10am-8pm',
    tags: ['smoothies', 'fruit', 'healthy']
  },
  {
    id: 'mamas-momos',
    name: "Mama's Momos",
    category: 'food',
    booth_number: '286',
    coordinates: [-123.3690, 44.0569],
    description: 'Tibetan momos and dumplings',
    hours: '11am-8pm',
    tags: ['tibetan', 'momos', 'dumplings']
  },
  {
    id: 'off-the-waffle',
    name: 'Off the Waffle',
    category: 'food',
    booth_number: 'W08',
    coordinates: [-123.3705, 44.0560],
    description: 'Belgian-style waffles',
    hours: '9am-8pm',
    tags: ['waffles', 'breakfast', 'dessert']
  },
  {
    id: 'pizza-co',
    name: 'Pizza Co',
    category: 'food',
    booth_number: '326',
    coordinates: [-123.3687, 44.0567],
    description: 'Classic pizza by the slice',
    hours: '11am-9pm',
    tags: ['pizza', 'italian']
  },
  {
    id: 'rising-moon',
    name: 'Rising Moon Ravioli',
    category: 'food',
    booth_number: 'L56',
    coordinates: [-123.3700, 44.0569],
    description: 'Handmade ravioli and pasta',
    hours: '11am-8pm',
    tags: ['ravioli', 'pasta', 'italian']
  },
  {
    id: 'rittas-burritos',
    name: "Ritta's Burritos",
    category: 'food',
    booth_number: 'L00',
    coordinates: [-123.3699, 44.0568],
    description: 'Giant burritos and Mexican fare',
    hours: '11am-9pm',
    tags: ['burritos', 'mexican']
  },
  {
    id: 'springfield-creamery',
    name: 'Springfield Creamery, Inc.',
    category: 'food',
    booth_number: '125',
    coordinates: [-123.3682, 44.0564],
    description: 'Nancy\'s yogurt and ice cream',
    hours: '10am-8pm',
    tags: ['ice cream', 'yogurt', 'dairy']
  },
  {
    id: 'stephanos-souvlaki',
    name: "Stephano's Souvlaki",
    category: 'food',
    booth_number: '850',
    coordinates: [-123.3695, 44.0566],
    description: 'Greek souvlaki and gyros',
    hours: '11am-9pm',
    tags: ['greek', 'souvlaki', 'gyros']
  },
  {
    id: 'the-vegan-truckstop',
    name: 'The Vegan Truckstop',
    category: 'food',
    booth_number: '290',
    coordinates: [-123.3691, 44.0569],
    description: 'Vegan comfort food',
    hours: '11am-8pm',
    tags: ['vegan', 'plant-based']
  },
  {
    id: 'tofu-palace',
    name: 'Tofu Palace',
    category: 'food',
    booth_number: '991',
    coordinates: [-123.3696, 44.0567],
    description: 'Tofu dishes and vegan options',
    hours: '11am-8pm',
    tags: ['tofu', 'vegan', 'asian']
  },
  {
    id: 'viva-vegetarian',
    name: 'Viva! Vegetarian Grill',
    category: 'food',
    booth_number: 'X26',
    coordinates: [-123.3709, 44.0594],
    description: 'Vegetarian grilled specialties',
    hours: '11am-8pm',
    tags: ['vegetarian', 'grill', 'healthy']
  },
  {
    id: 'white-bird-chicken',
    name: "White Bird's Cleveland Chicken",
    category: 'food',
    booth_number: '916',
    coordinates: [-123.3695, 44.0565],
    description: 'Fried chicken and southern sides',
    hours: '11am-9pm',
    tags: ['chicken', 'southern', 'fried']
  },
  {
    id: 'the-mac',
    name: 'The Mac',
    category: 'food',
    booth_number: 'X50',
    coordinates: [-123.3720, 44.0540],
    description: 'Gourmet mac and cheese',
    hours: '11am-8pm',
    tags: ['mac and cheese', 'comfort food']
  }
];

export const SAMPLE_POIS = [
  // Restrooms
  {
    id: 'poi1',
    type: 'restroom',
    name: 'Main Restrooms',
    coordinates: [-123.106, 44.075],
    amenities: ['wheelchair accessible', 'baby changing']
  },
  {
    id: 'poi2',
    type: 'restroom',
    name: 'North Restrooms',
    coordinates: [-123.105, 44.078],
    amenities: ['wheelchair accessible']
  },
  {
    id: 'poi3',
    type: 'restroom',
    name: 'South Restrooms',
    coordinates: [-123.107, 44.072],
    amenities: []
  },
  {
    id: 'poi4',
    type: 'restroom',
    name: 'East Restrooms',
    coordinates: [-123.101, 44.074],
    amenities: ['wheelchair accessible']
  },

  // Medical & First Aid
  {
    id: 'poi5',
    type: 'first-aid',
    name: 'First Aid Station',
    coordinates: [-123.105, 44.076],
    hours: '24/7',
    phone: '541-555-0111'
  },
  {
    id: 'poi6',
    type: 'medical',
    name: 'Medical Center',
    coordinates: [-123.108, 44.075],
    hours: '24/7',
    phone: '541-555-0911'
  },

  // Information
  {
    id: 'poi7',
    type: 'information',
    name: 'Main Info Booth',
    coordinates: [-123.107, 44.074],
    services: ['maps', 'lost & found', 'schedules']
  },
  {
    id: 'poi8',
    type: 'information',
    name: 'North Gate Info',
    coordinates: [-123.106, 44.079],
    services: ['maps', 'directions']
  },

  // Stages
  {
    id: 'poi9',
    type: 'stage',
    name: 'Main Stage',
    coordinates: [-123.106, 44.077],
    capacity: 5000,
    schedule: 'Check program'
  },
  {
    id: 'poi10',
    type: 'stage',
    name: 'Acoustic Stage',
    coordinates: [-123.104, 44.075],
    capacity: 500,
    schedule: 'Noon-8pm'
  },
  {
    id: 'poi11',
    type: 'stage',
    name: 'Dance Pavilion',
    coordinates: [-123.108, 44.073],
    capacity: 1000,
    schedule: '8pm-2am'
  },
  {
    id: 'poi12',
    type: 'stage',
    name: 'Kids Stage',
    coordinates: [-123.102, 44.076],
    capacity: 200,
    schedule: '10am-5pm'
  },

  // Water Stations
  {
    id: 'poi13',
    type: 'water',
    name: 'Water Station A',
    coordinates: [-123.104, 44.074],
    features: ['filtered', 'bottle filling']
  },
  {
    id: 'poi14',
    type: 'water',
    name: 'Water Station B',
    coordinates: [-123.108, 44.077],
    features: ['filtered', 'bottle filling']
  },
  {
    id: 'poi15',
    type: 'water',
    name: 'Water Station C',
    coordinates: [-123.103, 44.073],
    features: ['filtered']
  },

  // ATMs
  {
    id: 'poi16',
    type: 'atm',
    name: 'ATM - Main',
    coordinates: [-123.106, 44.074],
    bank: 'Multiple banks'
  },
  {
    id: 'poi17',
    type: 'atm',
    name: 'ATM - North',
    coordinates: [-123.105, 44.077],
    bank: 'Multiple banks'
  },

  // Security
  {
    id: 'poi18',
    type: 'security',
    name: 'Security Office',
    coordinates: [-123.109, 44.075],
    phone: '541-555-0110'
  },
  {
    id: 'poi19',
    type: 'security',
    name: 'Security Post North',
    coordinates: [-123.106, 44.078],
    phone: 'Radio Channel 1'
  },

  // Lost & Found
  {
    id: 'poi20',
    type: 'lost-found',
    name: 'Lost & Found',
    coordinates: [-123.107, 44.073],
    hours: '9am-7pm'
  },

  // Charging Stations
  {
    id: 'poi21',
    type: 'charging',
    name: 'Phone Charging Station',
    coordinates: [-123.105, 44.075],
    cost: '$2/hour'
  }
];

export const SAMPLE_PARKING = [
  {
    id: 'p1',
    name: 'Main Parking Lot',
    type: 'public',
    capacity: 500,
    current: 245,
    coordinates: [-123.108, 44.073],
    polygon: [
      [-123.109, 44.072],
      [-123.107, 44.072],
      [-123.107, 44.074],
      [-123.109, 44.074],
      [-123.109, 44.072]
    ],
    price: '$20/day'
  },
  {
    id: 'p2',
    name: 'North Parking',
    type: 'public',
    capacity: 300,
    current: 189,
    coordinates: [-123.106, 44.080],
    polygon: [
      [-123.107, 44.079],
      [-123.105, 44.079],
      [-123.105, 44.081],
      [-123.107, 44.081],
      [-123.107, 44.079]
    ],
    price: '$20/day'
  },
  {
    id: 'p3',
    name: 'South Parking',
    type: 'public',
    capacity: 250,
    current: 178,
    coordinates: [-123.107, 44.070],
    polygon: [
      [-123.108, 44.069],
      [-123.106, 44.069],
      [-123.106, 44.071],
      [-123.108, 44.071],
      [-123.108, 44.069]
    ],
    price: '$15/day'
  },
  {
    id: 'p4',
    name: 'Staff Parking',
    type: 'staff',
    capacity: 100,
    current: 67,
    coordinates: [-123.102, 44.078],
    polygon: [
      [-123.103, 44.077],
      [-123.101, 44.077],
      [-123.101, 44.079],
      [-123.103, 44.079],
      [-123.103, 44.077]
    ],
    requiredRole: 'staff',
    price: 'Free'
  },
  {
    id: 'p5',
    name: 'VIP Parking',
    type: 'vip',
    capacity: 50,
    current: 12,
    coordinates: [-123.104, 44.078],
    requiredRole: 'vip',
    price: '$50/day'
  },
  {
    id: 'p6',
    name: 'Handicap Parking',
    type: 'accessible',
    capacity: 30,
    current: 8,
    coordinates: [-123.107, 44.075],
    price: 'Free with permit'
  }
];

// Sample campsites
export const SAMPLE_CAMPSITES = [
  {
    id: 'c1',
    name: 'Quiet Camping',
    type: 'quiet',
    coordinates: [-123.110, 44.076],
    capacity: 100,
    amenities: ['restrooms', 'water'],
    rules: 'No music after 10pm',
    price: '$30/night'
  },
  {
    id: 'c2',
    name: 'Family Camping',
    type: 'family',
    coordinates: [-123.103, 44.071],
    capacity: 75,
    amenities: ['restrooms', 'water', 'playground'],
    rules: 'Family-friendly area',
    price: '$35/night'
  },
  {
    id: 'c3',
    name: 'Party Camping',
    type: 'party',
    coordinates: [-123.109, 44.071],
    capacity: 150,
    amenities: ['restrooms', 'water'],
    rules: '24-hour zone',
    price: '$25/night'
  },
  {
    id: 'c4',
    name: 'Staff Camping',
    type: 'staff',
    coordinates: [-123.101, 44.077],
    capacity: 200,
    amenities: ['showers', 'restrooms', 'water', 'charging'],
    rules: 'Staff only',
    requiredRole: 'staff',
    price: 'Free'
  },
  {
    id: 'c5',
    name: 'RV Camping',
    type: 'rv',
    coordinates: [-123.111, 44.074],
    capacity: 50,
    amenities: ['power', 'water', 'dump station'],
    rules: 'RVs and trailers only',
    price: '$50/night'
  }
];