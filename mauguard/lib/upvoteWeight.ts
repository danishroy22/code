/**
 * Calculate upvote weight based on number of upvotes
 * Uses logarithmic scale to cap at 10 regardless of upvote count
 * 
 * Formula: upvote_weight = Math.min(1 + Math.log10(upvotes + 1) * 3, 10)
 * 
 * Examples:
 * - 0 upvotes = 1
 * - 1 upvote = 1.90
 * - 9 upvotes = 3.90
 * - 99 upvotes = 6.90
 * - 999 upvotes = 9.90
 * - 9999+ upvotes = 10 (capped)
 */

export function calculateUpvoteWeight(upvoteCount: number): number {
  // Ensure upvote count is non-negative
  const count = Math.max(0, upvoteCount);
  
  // Logarithmic scale: 1 + log10(count + 1) * 3
  // log10(count + 1) ranges from 0 (at 0) to ~4 (at 9999)
  // Multiplying by 3 gives range of 0-12, then adding 1 gives 1-13
  const weight = 1 + Math.log10(count + 1) * 3;
  
  // Cap at 10
  const cappedWeight = Math.min(weight, 10);
  
  console.log(`⬆️ Upvote Weight: ${cappedWeight.toFixed(2)}/10 (${count} upvotes)`);
  
  return Number(cappedWeight.toFixed(2));
}

/**
 * Get upvote weight range for display
 */
export function getUpvoteWeightLevel(weight: number): 'Very Low' | 'Low' | 'Medium' | 'High' | 'Very High' {
  if (weight <= 2) return 'Very Low';
  if (weight <= 4) return 'Low';
  if (weight <= 6) return 'Medium';
  if (weight <= 8) return 'High';
  return 'Very High';
}

/**
 * Calculate number of upvotes needed for target weight
 * Inverse of calculateUpvoteWeight
 */
export function upvotesForWeight(targetWeight: number): number {
  if (targetWeight <= 1) return 0;
  if (targetWeight >= 10) return Infinity;
  
  // Reverse the formula: count = 10^((weight - 1) / 3) - 1
  const count = Math.pow(10, (targetWeight - 1) / 3) - 1;
  return Math.floor(count);
}
