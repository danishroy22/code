/**
 * Calculate reports weight on a scale of 1-10
 * Uses logarithmic scaling similar to upvote weight
 * 
 * Formula: 1 + log10(count + 1) * 3, capped at 10
 * 
 * Examples:
 * - 0 reports = 1.00
 * - 1 report = 1.90
 * - 9 reports = 3.90
 * - 99 reports = 6.90
 * - 999+ reports = 10.00 (capped)
 */

export function calculateReportsWeight(reportsCount: number): number {
  if (reportsCount < 0) {
    console.warn(`⚠️ Invalid reports count: ${reportsCount}, using 0`);
    reportsCount = 0;
  }

  // Formula: 1 + log10(count + 1) * 3, capped at 10
  const weight = 1 + Math.log10(reportsCount + 1) * 3;
  const cappedWeight = Math.min(weight, 10);

  return parseFloat(cappedWeight.toFixed(2));
}

/**
 * Get weight category description for UI display
 */
export function getReportsWeightCategory(weight: number): string {
  if (weight <= 2) return "Low reports";
  if (weight <= 4) return "Moderate reports";
  if (weight <= 6) return "Notable reports";
  if (weight <= 8) return "High reports";
  return "Very high reports";
}

/**
 * Format weight for display with icon
 */
export function formatReportsWeight(weight: number): string {
  const category = getReportsWeightCategory(weight);
  const percent = (weight / 10) * 100;
  return `${category} (${weight.toFixed(2)}/10)`;
}
