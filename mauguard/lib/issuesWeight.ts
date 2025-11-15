/**
 * Calculate issues weight on a scale of 1-10
 * Uses logarithmic scaling similar to upvote and reports weight
 * 
 * Represents the number of users who reported being injured by this incident
 * Formula: 1 + log10(count + 1) * 3, capped at 10
 * 
 * Examples:
 * - 0 issues = 1.00
 * - 1 issue = 1.90
 * - 9 issues = 3.90
 * - 99 issues = 6.90
 * - 999+ issues = 10.00 (capped)
 */

export function calculateIssuesWeight(issuesCount: number): number {
  if (issuesCount < 0) {
    console.warn(`⚠️ Invalid issues count: ${issuesCount}, using 0`);
    issuesCount = 0;
  }

  // Formula: 1 + log10(count + 1) * 3, capped at 10
  const weight = 1 + Math.log10(issuesCount + 1) * 3;
  const cappedWeight = Math.min(weight, 10);

  return parseFloat(cappedWeight.toFixed(2));
}

/**
 * Get weight category description for UI display
 */
export function getIssuesWeightCategory(weight: number): string {
  if (weight <= 2) return "Few injuries";
  if (weight <= 4) return "Some injuries";
  if (weight <= 6) return "Multiple injuries";
  if (weight <= 8) return "Many injuries";
  return "Critical injuries";
}

/**
 * Format weight for display with icon
 */
export function formatIssuesWeight(weight: number): string {
  const category = getIssuesWeightCategory(weight);
  return `${category} (${weight.toFixed(2)}/10)`;
}
