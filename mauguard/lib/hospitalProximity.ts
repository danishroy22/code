/**
 * Calculate location importance score based on hospital proximity
 * Score: 1-10 (1 = far from hospital, 10 = very close to hospital)
 */

const MAPBOX_TOKEN = 'pk.eyJ1Ijoib3dlaXNzZyIsImEiOiJjbWh1cmowMzYwMnhkMmxzYm92bTg4a3BvIn0.bBRZq9gPE8U7oGdby0LQkA';

// Haversine formula to calculate distance between two coordinates in km
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Convert distance (km) to proximity score (1-10)
// Score increases as distance decreases (closer = higher score)
function distanceToScore(distanceKm: number): number {
  // Scoring logic:
  // 0-0.5 km: score 10 (very close)
  // 0.5-1 km: score 9
  // 1-2 km: score 8
  // 2-5 km: score 7
  // 5-10 km: score 6
  // 10-20 km: score 5
  // 20+ km: score 1
  
  if (distanceKm <= 0.5) return 10;
  if (distanceKm <= 1) return 9;
  if (distanceKm <= 2) return 8;
  if (distanceKm <= 5) return 7;
  if (distanceKm <= 10) return 6;
  if (distanceKm <= 20) return 5;
  return 1;
}

export async function calculateLocationImportance(latitude: number, longitude: number): Promise<number> {
  try {
    // Query Mapbox for nearest hospital
    const query = `hospital`;
    const proximity = `${longitude},${latitude}`;
    
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?proximity=${proximity}&limit=1&access_token=${MAPBOX_TOKEN}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.warn('Failed to fetch hospital data from Mapbox');
      return 5; // Default score if API fails
    }
    
    const data = await response.json();
    
    if (!data.features || data.features.length === 0) {
      console.warn('No hospitals found nearby');
      return 1;
    }
    
    // Get the closest hospital
    const closestHospital = data.features[0];
    const hospitalCoords = closestHospital.geometry.coordinates;
    const hospitalLat = hospitalCoords[1];
    const hospitalLon = hospitalCoords[0];
    
    // Calculate distance
    const distance = calculateDistance(latitude, longitude, hospitalLat, hospitalLon);
    console.log(`🏥 Hospital found: ${closestHospital.place_name} (${distance.toFixed(2)} km away)`);
    
    // Convert to score
    const score = distanceToScore(distance);
    console.log(`📍 Location importance score: ${score}/10`);
    
    return score;
  } catch (error) {
    console.error('Error calculating hospital proximity:', error);
    return 5; // Default score on error
  }
}
