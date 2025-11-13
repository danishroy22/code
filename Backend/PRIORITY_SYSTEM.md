# MauGuard Priority Calculation System

## Overview

The MauGuard priority system calculates a **0-10 priority score** for each infrastructure incident based on multiple weighted factors. This ensures fair resource allocation across Mauritius while responding to genuine severity.

## Priority Formula

```
Priority Score = (Severity × 0.5) + (Report Density × 0.2) + (Location × 0.15) + (Time × 0.1) + (Equity × 0.05)
```

### Factor Breakdown

| Factor | Weight | Range | Description |
|--------|--------|-------|-------------|
| **Severity** | 50% | 1-10 | AI-assessed damage severity |
| **Report Density** | 20% | 0-10 | Number of reports (logarithmic, caps at 1000) |
| **Location Importance** | 15% | 0-10 | Based on regional significance |
| **Time Weight** | 10% | 0-10 | Age of incident (older = higher) |
| **Equity Boost** | 5% | 0-10 | Regional balance adjustment |

---

## Priority Levels

| Level | Score Range | Color | Action |
|-------|-------------|-------|--------|
| 🔴 **High** | 7.0 - 10.0 | Red `#FF0000` | Immediate attention required |
| 🟡 **Medium** | 4.0 - 6.9 | Yellow `#F0FF1D` | Schedule for repair |
| 🟢 **Low** | 0.0 - 3.9 | Green `#1BFF52` | Monitor and batch fix |

---

## Location Zones

### High Priority Zones (Weight: 0.90-1.00)
- **Port Louis** (Capital, highest traffic)
- **Curepipe** (Central business district)
- **Quatre Bornes** (Commercial hub)
- **Vacoas** (Administrative center)

### Medium Priority Zones (Weight: 0.75-0.85)
- Beau Bassin, Rose Hill, Mahebourg

### Standard Zones (Weight: 0.50-0.70)
- Flacq, Grand Baie, other regions

### Default (Weight: 0.50)
- Rural/unclassified areas

---

## Report Density Calculation

Uses **logarithmic scaling** to prevent spam:

```typescript
reportDensityScore = min(log10(reportCount), 3) / 3 × 10
```

| Reports | Score |
|---------|-------|
| 1 | 0.0 |
| 10 | 3.3 |
| 100 | 6.7 |
| 1000+ | 10.0 (capped) |

---

## Time-Based Priority

Older incidents gradually gain priority:

```typescript
timeWeight = min(0.1 + (daysOld / 7) × 0.1, 1.0)
```

| Age | Weight | Contribution |
|-----|--------|--------------|
| 0-7 days | 0.1 | 1.0 |
| 1 month | 0.5 | 5.0 |
| 10+ weeks | 1.0 | 10.0 (max) |

---

## Equity Boost

Normalizes reports by population density to prevent rural neglect:

```typescript
equityScore = min((reportCount / regionDensity) × 0.5, 10)
```

**Example:**
- **Port Louis** (density 1.0): 10 reports → score 5.0
- **Flacq** (density 0.4): 10 reports → score 12.5 (capped at 10.0)

This gives rural areas a boost for the same report volume.

---

## Implementation

### 1. Database Schema

Run the migration:
```sql
-- See Backend/migrations/add_priority_fields.sql
```

Adds columns:
- `severity` (DECIMAL 3,1)
- `priority_score` (DECIMAL 4,2)
- `priority_level` (TEXT)
- `location_importance` (DECIMAL 3,2)
- `time_weight` (DECIMAL 3,2)
- `equity_boost` (DECIMAL 4,2)

### 2. Priority Calculator

**Files:**
- `web/lib/priorityCalculator.ts`
- `mauguard/lib/priorityCalculator.ts`

**Usage:**
```typescript
import { calculatePriority, getPriorityColor } from '@/lib/priorityCalculator';

const priority = calculatePriority({
  severity: 8,
  reportCount: 45,
  latitude: -20.3235,
  longitude: 57.5424,
  reportDate: '2024-11-01T10:00:00Z',
});

// Result:
// {
//   priorityScore: 7.32,
//   priorityLevel: 'High',
//   breakdown: {
//     severityContribution: 4.00,
//     reportDensityContribution: 1.10,
//     locationContribution: 1.43,
//     timeContribution: 0.64,
//     equityContribution: 0.15
//   }
// }
```

### 3. Automatic Calculation

Priority is **automatically calculated** when:
- ✅ New incident is created
- ✅ Incident is upvoted (recalculates with new count)
- ✅ Incidents are fetched (if not pre-calculated)

### 4. UI Display

**Web Map:**
- Markers colored by priority score
- Popups show priority level

**Mobile App:**
- Priority badge on incident cards
- Shows level and score (e.g., "High (7.3)")

---

## Configuration

### Updating Location Zones

Edit `priorityCalculator.ts`:

```typescript
const LOCATION_CONTEXTS = {
  newCity: { 
    lat: -20.xxxx, 
    lng: 57.xxxx, 
    radius: 5,      // km
    weight: 0.95,   // 0-1
    name: 'New City' 
  },
  // ...
};
```

### Updating Population Density

```typescript
const REGIONAL_DENSITY = {
  newCity: 0.75,  // 0-1 (1.0 = highest density)
  // ...
};
```

### Tuning Weights

Adjust in `calculatePriority()`:

```typescript
const severityWeight = 0.5;         // 50%
const reportDensityWeight = 0.2;    // 20%
const locationWeight = 0.15;        // 15%
const timeWeight = 0.1;             // 10%
const equityWeight = 0.05;          // 5%
```

---

## Examples

### Example 1: Major Pothole in Port Louis
```
Severity: 9
Reports: 150
Location: Port Louis (weight 1.0)
Age: 5 days

Calculation:
- Severity: 9 × 0.5 = 4.50
- Density: log10(150)/3 × 10 × 0.2 = 1.46
- Location: 1.0 × 10 × 0.15 = 1.50
- Time: 0.17 × 10 × 0.1 = 0.17
- Equity: 5.0 × 0.05 = 0.25

Priority: 7.88 → HIGH 🔴
```

### Example 2: Minor Leak in Rural Area
```
Severity: 4
Reports: 3
Location: Flacq (weight 0.65)
Age: 30 days

Calculation:
- Severity: 4 × 0.5 = 2.00
- Density: log10(3)/3 × 10 × 0.2 = 0.32
- Location: 0.65 × 10 × 0.15 = 0.98
- Time: 0.53 × 10 × 0.1 = 0.53
- Equity: 3.75 × 0.05 = 0.19

Priority: 4.02 → MEDIUM 🟡
```

---

## Testing

```bash
# Web
cd web
npm test lib/priorityCalculator.test.ts

# Mobile
cd mauguard
npm test lib/priorityCalculator.test.ts
```

---

## Future Enhancements

1. **Real-time Updates**: WebSocket notifications when incidents reach high priority
2. **Machine Learning**: Train model on resolution times to optimize weights
3. **Weather Integration**: Boost priority during rainy season for water issues
4. **Authority Dashboard**: Filter and sort by priority for resource planning
5. **Historical Analysis**: Track average resolution time per priority level
6. **Dynamic Weights**: Adjust based on available repair crews and resources

---

## Support

For questions or issues:
- Check logs: `console.log` statements in `incidentService.ts`
- Verify database columns exist: Run migration first
- Test calculator: Use `calculatePriority()` with sample data

---

**Last Updated:** November 2024  
**Version:** 1.0.0
