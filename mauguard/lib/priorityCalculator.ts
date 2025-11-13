/**
 * MauGuard Priority Calculation Engine
 * 
 * Calculates incident priority based on:
 * - Severity (40%): AI-generated severity score (1-5 normalized to 1-10)
 * - Location Importance (30%): Hospital proximity (1-10 scale)
 * - Time Weight (15%): Incident age in weeks (1-10+ scale)
 * - Equity Boost (15%): Regional density inverse (1-10 scale)
 * 
 * Formula: priority_score = (severity × 0.40) + (location_importance × 0.30) + (time_weight × 0.15) + (equity_boost × 0.15)
 * Result: 0-10 scale
 */

export interface PriorityInputs {
  severity?: number; // 1-5 from AI model (will be normalized to 1-10)
  severity_ai?: number; // Alternative name for severity (1-5)
  location_importance?: number; // 1-10 from hospital proximity
  time_weight?: number; // 1+ from weeks active
  equity_boost?: number; // 1-10 from regional density
  reportCount?: number; // Number of reports/upvotes (legacy)
  latitude?: number; // Legacy
  longitude?: number; // Legacy
  reportDate?: string | Date; // Legacy
  incidentType?: 'pothole' | 'leak' | 'cable';
}

export interface PriorityResult {
  priorityScore: number; // 0-10 final score
  priorityLevel: 'Low' | 'Medium' | 'High';
  breakdown?: {
    severityContribution: number;
    locationContribution: number;
    timeContribution: number;
    equityContribution: number;
  };
}

// Mauritius location contexts (simplified zones)
// Based on major cities and regions
const LOCATION_CONTEXTS = {
  // High priority zones (main cities, high traffic)
  portLouis: { lat: -20.1609, lng: 57.5012, radius: 5, weight: 1.0, name: 'Port Louis' },
  curepipe: { lat: -20.3235, lng: 57.5424, radius: 3, weight: 0.95, name: 'Curepipe' },
  quatreBornes: { lat: -20.2658, lng: 57.4789, radius: 3, weight: 0.95, name: 'Quatre Bornes' },
  vacoas: { lat: -20.2980, lng: 57.4783, radius: 3, weight: 0.90, name: 'Vacoas' },
  
  // Medium priority zones
  beauBassin: { lat: -20.2531, lng: 57.4664, radius: 3, weight: 0.85, name: 'Beau Bassin' },
  roseHill: { lat: -20.2317, lng: 57.4789, radius: 3, weight: 0.85, name: 'Rose Hill' },
  mahebourg: { lat: -20.4081, lng: 57.7000, radius: 4, weight: 0.75, name: 'Mahebourg' },
  
  // Lower priority but still important
  flacq: { lat: -20.1833, lng: 57.7167, radius: 5, weight: 0.65, name: 'Flacq' },
  grandBaie: { lat: -20.0116, lng: 57.5803, radius: 4, weight: 0.70, name: 'Grand Baie' },
  
  // Default for other areas
  default: { weight: 0.50, name: 'Other' }
};

// Population density estimates (normalized)
// Higher density = higher expected report volume, so we normalize down
const REGIONAL_DENSITY = {
  portLouis: 1.0,     // Highest density
  curepipe: 0.85,
  quatreBornes: 0.90,
  vacoas: 0.80,
  beauBassin: 0.85,
  roseHill: 0.85,
  mahebourg: 0.50,
  flacq: 0.40,
  grandBaie: 0.60,
  default: 0.30       // Rural/sparse areas
};

/**
 * Calculate distance between two points using Haversine formula
 */
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Determine location importance based on coordinates
 */
function getLocationImportance(lat: number, lng: number): { weight: number; region: string; density: number } {
  let closestZone = LOCATION_CONTEXTS.default;
  let minDistance = Infinity;
  let regionKey = 'default';

  // Find closest zone
  for (const [key, zone] of Object.entries(LOCATION_CONTEXTS)) {
    if (key === 'default' || !('lat' in zone)) continue;
    
    const distance = calculateDistance(lat, lng, zone.lat, zone.lng);
    
    if (distance < zone.radius && distance < minDistance) {
      closestZone = zone;
      minDistance = distance;
      regionKey = key;
    }
  }

  return {
    weight: closestZone.weight,
    region: closestZone.name,
    density: REGIONAL_DENSITY[regionKey as keyof typeof REGIONAL_DENSITY] || REGIONAL_DENSITY.default
  };
}

/**
 * Calculate time-based weight
 * Older incidents get higher priority (slight boost over time)
 */
function getTimeWeight(reportDate: string | Date): number {
  const now = new Date();
  const reported = new Date(reportDate);
  const daysDiff = (now.getTime() - reported.getTime()) / (1000 * 60 * 60 * 24);
  
  // Gradual increase: 0.1 base, +0.1 per week, capped at 1.0
  const timeWeight = Math.min(0.1 + (daysDiff / 7) * 0.1, 1.0);
  return timeWeight;
}

/**
 * Calculate report density contribution (logarithmic)
 * Prevents spam, caps at 1000 reports
 */
function getReportDensityScore(reportCount: number): number {
  if (reportCount <= 0) return 0;
  
  // log10 scale, capped at 3 (1000 reports)
  const logScore = Math.min(Math.log10(reportCount), 3);
  
  // Normalize to 0-10 scale (3 -> 10)
  return (logScore / 3) * 10;
}

/**
 * Calculate equity boost for regional balance
 * Lower density areas get boost to prevent neglect
 */
function getEquityBoost(reportCount: number, density: number): number {
  // Normalize reports by population density
  // Lower density = higher boost
  const normalizedCount = reportCount / (density + 0.1);
  
  // Convert to 0-10 scale with diminishing returns
  return Math.min(normalizedCount * 0.5, 10);
}

/**
 * Main priority calculation function using direct metrics
 * 
 * Formula:
 * priority_score = (severity_norm × 0.40) + (location_importance × 0.30) + (time_weight × 0.15) + (equity_boost × 0.15)
 * 
 * Where:
 * - severity_norm: AI severity (1-5) normalized to 1-10 scale by multiplying by 2
 * - location_importance: Hospital proximity score (1-10)
 * - time_weight: Weeks active (1+, normalized to 1-10 scale)
 * - equity_boost: Regional density inverse (1-10)
 */
export function calculatePriority(inputs: PriorityInputs): PriorityResult {
  // Get severity (AI model returns 1-5, normalize to 1-10)
  const severity_ai = inputs.severity_ai || inputs.severity || 0;
  const severityNormalized = Math.min(severity_ai * 2, 10); // 1-5 → 2-10 scale
  
  // Get location importance (1-10 scale, default 5 for unknown)
  const location_importance = inputs.location_importance || 5;
  
  // Get time weight (1+ scale, cap at 10)
  const time_weight = Math.min(inputs.time_weight || 1, 10);
  
  // Get equity boost (1-10 scale, default 5 for unknown)
  const equity_boost = inputs.equity_boost || 5;
  
  // Calculate contributions with weights
  const severityWeight = 0.40;
  const locationWeight = 0.30;
  const timeWeight = 0.15;
  const equityWeight = 0.15;
  
  const severityContribution = severityNormalized * severityWeight;
  const locationContribution = location_importance * locationWeight;
  const timeContribution = time_weight * timeWeight;
  const equityContribution = equity_boost * equityWeight;
  
  // Calculate final priority score (0-10 scale)
  const priorityScore = Math.min(
    severityContribution +
    locationContribution +
    timeContribution +
    equityContribution,
    10
  );

  // Determine priority level based on score
  let priorityLevel: 'Low' | 'Medium' | 'High';
  if (priorityScore >= 7.0) {
    priorityLevel = 'High';
  } else if (priorityScore >= 4.0) {
    priorityLevel = 'Medium';
  } else {
    priorityLevel = 'Low';
  }

  console.log(`📊 Priority Calculation:`, {
    severity_ai: severity_ai,
    severity_normalized: severityNormalized,
    location_importance: location_importance,
    time_weight: time_weight,
    equity_boost: equity_boost,
    severityContribution: Number(severityContribution.toFixed(2)),
    locationContribution: Number(locationContribution.toFixed(2)),
    timeContribution: Number(timeContribution.toFixed(2)),
    equityContribution: Number(equityContribution.toFixed(2)),
    priorityScore: Number(priorityScore.toFixed(2)),
    priorityLevel: priorityLevel,
  });

  return {
    priorityScore: Number(priorityScore.toFixed(2)),
    priorityLevel,
    breakdown: {
      severityContribution: Number(severityContribution.toFixed(2)),
      locationContribution: Number(locationContribution.toFixed(2)),
      timeContribution: Number(timeContribution.toFixed(2)),
      equityContribution: Number(equityContribution.toFixed(2)),
    }
  };
}

/**
 * Get priority color for UI display
 */
export function getPriorityColor(priorityScore: number): string {
  if (priorityScore >= 7.0) return '#FF0000'; // Red (High)
  if (priorityScore >= 4.0) return '#F0FF1D'; // Yellow (Medium)
  return '#1BFF52'; // Green (Low)
}

/**
 * Batch calculate priorities for multiple incidents
 */
export function calculateBatchPriorities(incidents: PriorityInputs[]): PriorityResult[] {
  return incidents.map(incident => calculatePriority(incident));
}
