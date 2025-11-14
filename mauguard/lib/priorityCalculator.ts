/**
 * MauGuard Priority Calculation Engine - Refactored
 * 
 * Calculates incident priority based on database scores only:
 * - Severity (40%): AI-generated severity score (1-5 normalized to 1-10)
 * - Upvote Weight (20%): Community engagement score (1-10 scale)
 * - Equity Boost (15%): Regional density inverse (1-10 scale)
 * - Time Weight (15%): Incident age in weeks (1-10+ scale)
 * - Location Importance (10%): Hospital proximity (1-10 scale)
 * 
 * Formula: priority_score = (severity × 0.40) + (upvote_weight × 0.20) + (equity_boost × 0.15) + (time_weight × 0.15) + (location_importance × 0.10)
 * Result: 0-10 scale
 */

export interface PriorityInputs {
  severity?: number; // 1-5 from AI model (will be normalized to 1-10)
  severity_ai?: number; // Alternative name for severity (1-5)
  location_importance?: number; // 1-10 from hospital proximity
  time_weight?: number; // 1-10 from weeks active
  equity_boost?: number; // 1-10 from regional density
  upvote_weight?: number; // 1-10 from community upvotes
}

export interface PriorityResult {
  priorityScore: number; // 0-10 final score
  priorityLevel: 'Low' | 'Medium' | 'High';
  breakdown: {
    severityContribution: number;
    upvoteContribution: number;
    equityContribution: number;
    timeContribution: number;
    locationContribution: number;
  };
}
export function calculatePriority(inputs: PriorityInputs): PriorityResult {
  // Get severity (AI model returns 1-5, normalize to 1-10)
  const severity_ai = inputs.severity_ai || inputs.severity || 0;
  const severityNormalized = Math.min(severity_ai * 2, 10); // 1-5 → 2-10 scale
  
  // Get upvote weight (1-10 scale, default 1 for new incidents)
  const upvote_weight = inputs.upvote_weight || 1;
  
  // Get equity boost (1-10 scale, default 5 for unknown)
  const equity_boost = inputs.equity_boost || 5;
  
  // Get time weight (1-10 scale, default 1 for new incidents)
  const time_weight = Math.min(inputs.time_weight || 1, 10);
  
  // Get location importance (1-10 scale, default 5 for unknown)
  const location_importance = inputs.location_importance || 5;
  
  // Weight distribution (total = 100%)
  const severityWeight = 0.40;      // 40%
  const upvoteWeight = 0.20;        // 20%
  const equityWeight = 0.15;        // 15%
  const timeWeight = 0.15;          // 15%
  const locationWeight = 0.10;      // 10%
  
  // Calculate weighted contributions
  const severityContribution = severityNormalized * severityWeight;
  const upvoteContribution = upvote_weight * upvoteWeight;
  const equityContribution = equity_boost * equityWeight;
  const timeContribution = time_weight * timeWeight;
  const locationContribution = location_importance * locationWeight;
  
  // Calculate final priority score (0-10 scale)
  const priorityScore = Math.min(
    severityContribution +
    upvoteContribution +
    equityContribution +
    timeContribution +
    locationContribution,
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
    severity_ai,
    severity_normalized: severityNormalized,
    upvote_weight,
    equity_boost,
    time_weight,
    location_importance,
    severityContribution: Number(severityContribution.toFixed(2)),
    upvoteContribution: Number(upvoteContribution.toFixed(2)),
    equityContribution: Number(equityContribution.toFixed(2)),
    timeContribution: Number(timeContribution.toFixed(2)),
    locationContribution: Number(locationContribution.toFixed(2)),
    priorityScore: Number(priorityScore.toFixed(2)),
    priorityLevel,
  });

  return {
    priorityScore: Number(priorityScore.toFixed(2)),
    priorityLevel,
    breakdown: {
      severityContribution: Number(severityContribution.toFixed(2)),
      upvoteContribution: Number(upvoteContribution.toFixed(2)),
      equityContribution: Number(equityContribution.toFixed(2)),
      timeContribution: Number(timeContribution.toFixed(2)),
      locationContribution: Number(locationContribution.toFixed(2)),
    }
  };
}
