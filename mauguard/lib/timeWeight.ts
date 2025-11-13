/**
 * Calculate time weight based on how long an incident has been active
 * time_weight = number of complete weeks since incident was reported
 * Example: 2 weeks active = time_weight of 2 (whole numbers only)
 */

export function calculateTimeWeight(reportDate: string | Date): number {
  const now = new Date();
  const reported = new Date(reportDate);
  
  // Calculate difference in milliseconds
  const diffMs = now.getTime() - reported.getTime();
  
  // Convert to weeks (1 week = 7 days = 604800000 ms)
  const weeks = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
  
  // Increment by 1: 0 weeks = 1, 1 week = 2, 2 weeks = 3, etc.
  return weeks + 1;
}
