/**
 * MauGuard Priority Calculation Engine - Refactored
 * 
 * Calculates incident priority based on database scores only:
 * - Severity (50%): AI-generated severity score (1-5 normalized to 1-10)
 * - Reports Weight (15%): Number of reports on incident (1-10 scale, logarithmic)
 * - Number of Issues (15%): Number of injuries reported (1-10 scale, logarithmic)
 * - Location Importance (10%): Hospital proximity (1-10 scale)
 * - Time Weight (5%): Incident age in weeks (1-10+ scale)
 * - Equity Boost (3%): Regional density inverse (1-10 scale)
 * - Upvote Weight (2%): Community engagement score (1-10 scale)
 * 
 * Formula: priority_score = (severity × 0.50) + (reports_weight × 0.15) + (num_of_issues × 0.15) + (location_importance × 0.10) + (time_weight × 0.05) + (equity_boost × 0.03) + (upvote_weight × 0.02)
 * Result: 0-10 scale
 */

export interface PriorityInputs {
  severity?: number; // 1-5 from AI model (will be normalized to 1-10)
  severity_ai?: number; // Alternative name for severity (1-5)
  location_importance?: number; // 1-10 from hospital proximity
  time_weight?: number; // 1-10 from weeks active
  equity_boost?: number; // 1-10 from regional density
  upvote_weight?: number; // 1-10 from community upvotes
  reports_weight?: number; // 1-10 from number of reports
  num_of_issues?: number; // 1-10 from number of injuries
}

export interface PriorityResult {
  priorityScore: number; // 0-10 final score
  priorityLevel: 'Low' | 'Medium' | 'High';
  breakdown: {
    severityContribution: number;
    reportsContribution: number;
    issuesContribution: number;
    locationContribution: number;
    timeContribution: number;
    equityContribution: number;
    upvoteContribution: number;
  };
}
export function calculatePriority(inputs: PriorityInputs): PriorityResult {
  // Get severity (AI model returns 1-5, normalize to 1-10)
  const severity_ai = inputs.severity_ai || inputs.severity || 0;
  const severityNormalized = Math.min(severity_ai * 2, 10); // 1-5 → 2-10 scale
  
  // Get reports weight (1-10 scale, default 1 for new incidents)
  const reports_weight = inputs.reports_weight || 1;
  
  // Get num_of_issues weight (1-10 scale, default 1 for new incidents)
  const num_of_issues = inputs.num_of_issues || 1;
  
  // Get upvote weight (1-10 scale, default 1 for new incidents)
  const upvote_weight = inputs.upvote_weight || 1;
  
  // Get equity boost (1-10 scale, default 5 for unknown)
  const equity_boost = inputs.equity_boost || 5;
  
  // Get time weight (1-10 scale, default 1 for new incidents)
  const time_weight = Math.min(inputs.time_weight || 1, 10);
  
  // Get location importance (1-10 scale, default 5 for unknown)
  const location_importance = inputs.location_importance || 5;
  
  // Weight distribution (total = 100%)
  const severityWeight = 0.50;      // 50%
  const reportsWeight = 0.15;       // 15%
  const issuesWeight = 0.15;        // 15%
  const locationWeight = 0.10;      // 10%
  const timeWeight = 0.05;          // 5%
  const equityWeight = 0.03;        // 3%
  const upvoteWeight = 0.02;        // 2%
  
  // Calculate weighted contributions
  const severityContribution = severityNormalized * severityWeight;
  const reportsContribution = reports_weight * reportsWeight;
  const issuesContribution = num_of_issues * issuesWeight;
  const locationContribution = location_importance * locationWeight;
  const timeContribution = time_weight * timeWeight;
  const equityContribution = equity_boost * equityWeight;
  const upvoteContribution = upvote_weight * upvoteWeight;
  
  // Calculate final priority score (0-10 scale)
  const priorityScore = Math.min(
    severityContribution +
    reportsContribution +
    issuesContribution +
    locationContribution +
    timeContribution +
    equityContribution +
    upvoteContribution,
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

  console.log(`📊 Priority Calculation (NEW WEIGHTS):`, {
    severity_ai,
    severity_normalized: severityNormalized,
    reports_weight,
    num_of_issues,
    upvote_weight,
    equity_boost,
    time_weight,
    location_importance,
    severityContribution: Number(severityContribution.toFixed(2)),
    reportsContribution: Number(reportsContribution.toFixed(2)),
    issuesContribution: Number(issuesContribution.toFixed(2)),
    locationContribution: Number(locationContribution.toFixed(2)),
    timeContribution: Number(timeContribution.toFixed(2)),
    equityContribution: Number(equityContribution.toFixed(2)),
    upvoteContribution: Number(upvoteContribution.toFixed(2)),
    priorityScore: Number(priorityScore.toFixed(2)),
    priorityLevel,
  });

  return {
    priorityScore: Number(priorityScore.toFixed(2)),
    priorityLevel,
    breakdown: {
      severityContribution: Number(severityContribution.toFixed(2)),
      reportsContribution: Number(reportsContribution.toFixed(2)),
      issuesContribution: Number(issuesContribution.toFixed(2)),
      locationContribution: Number(locationContribution.toFixed(2)),
      timeContribution: Number(timeContribution.toFixed(2)),
      equityContribution: Number(equityContribution.toFixed(2)),
      upvoteContribution: Number(upvoteContribution.toFixed(2)),
    }
  };
}
