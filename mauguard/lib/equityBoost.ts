/**
 * Calculate equity boost based on incident location
 * Prevents bias towards densely populated areas
 * Lower density areas get higher boost to ensure fair coverage
 * Returns 1-10 score
 */

// Mauritius region definitions with population density weights
const MAURITIUS_REGIONS = {
  portLouis: {
    name: 'Port Louis',
    lat: -20.1609,
    lng: 57.5012,
    radius: 12,
    populationDensity: 1.0, // Highest density (reference point)
  },
  curepipe: {
    name: 'Curepipe',
    lat: -20.3235,
    lng: 57.5424,
    radius: 10,
    populationDensity: 0.85,
  },
  quatreBornes: {
    name: 'Quatre Bornes',
    lat: -20.2658,
    lng: 57.4789,
    radius: 10,
    populationDensity: 0.90,
  },
  vacoas: {
    name: 'Vacoas',
    lat: -20.2980,
    lng: 57.4783,
    radius: 10,
    populationDensity: 0.80,
  },
  beauBassin: {
    name: 'Beau Bassin',
    lat: -20.2531,
    lng: 57.4664,
    radius: 10,
    populationDensity: 0.80,
  },
  roseHill: {
    name: 'Rose Hill',
    lat: -20.2317,
    lng: 57.4789,
    radius: 10,
    populationDensity: 0.85,
  },
  mahebourg: {
    name: 'Mahebourg',
    lat: -20.4081,
    lng: 57.7000,
    radius: 15,
    populationDensity: 0.50,
  },
  grandBaie: {
    name: 'Grand Baie',
    lat: -20.0116,
    lng: 57.5803,
    radius: 15,
    populationDensity: 0.60,
  },
  flacq: {
    name: 'Flacq',
    lat: -20.1833,
    lng: 57.7167,
    radius: 18,
    populationDensity: 0.40,
  },
};

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLng = (lng2 - lng1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Find which region an incident is in
 */
function findRegion(latitude: number, longitude: number): {
  name: string;
  populationDensity: number;
} {
  let closestRegion = {
    name: 'Rural/Other',
    populationDensity: 0.30, // Rural areas get highest boost
  };
  let minDistance = Infinity;

  for (const region of Object.values(MAURITIUS_REGIONS)) {
    const distance = calculateDistance(latitude, longitude, region.lat, region.lng);

    if (distance <= region.radius && distance < minDistance) {
      closestRegion = {
        name: region.name,
        populationDensity: region.populationDensity,
      };
      minDistance = distance;
    }
  }

  return closestRegion;
}

/**
 * Calculate equity boost (1-10 scale)
 * Lower density areas get HIGHER boost
 * 
 * Logic:
 * - Rural areas (0.30 density) → boost 10 (highest priority)
 * - Sparse areas (0.40-0.60) → boost 8-9
 * - Medium areas (0.80-0.85) → boost 5-7
 * - Dense areas (0.90-1.0) → boost 1-3 (lowest priority, already has many reports)
 */
export function calculateEquityBoost(latitude: number, longitude: number): number {
  const region = findRegion(latitude, longitude);
  const density = region.populationDensity;

  console.log(`📍 Location: ${region.name} (Density: ${(density * 100).toFixed(0)}%)`);

  // Inverse relationship: lower density = higher boost
  // Formula: boost = (1 - density) * 10, scaled to 1-10 range
  let boost: number;

  if (density <= 0.30) {
    // Rural areas
    boost = 10;
  } else if (density <= 0.40) {
    boost = 9;
  } else if (density <= 0.60) {
    boost = 8;
  } else if (density <= 0.80) {
    boost = 6;
  } else if (density <= 0.85) {
    boost = 5;
  } else if (density <= 0.90) {
    boost = 3;
  } else {
    // High density (0.90-1.0)
    boost = 1;
  }

  console.log(`⚖️  Equity boost: ${boost}/10 (lower density = higher boost)`);

  return boost;
}

/**
 * Get region information for display
 */
export function getRegionInfo(latitude: number, longitude: number): string {
  const region = findRegion(latitude, longitude);
  return `${region.name} (${(region.populationDensity * 100).toFixed(0)}% density)`;
}
