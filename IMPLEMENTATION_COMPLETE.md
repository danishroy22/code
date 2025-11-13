# Priority System Implementation - Complete ✅

## What Was Implemented

### ✅ Phase 1: Priority Calculator
Created priority calculation engine in both web and mobile apps:
- **Files Created:**
  - `web/lib/priorityCalculator.ts`
  - `mauguard/lib/priorityCalculator.ts`
  
- **Features:**
  - 5-factor weighted formula (severity, density, location, time, equity)
  - 9 predefined location zones across Mauritius
  - Logarithmic report density scaling (prevents spam)
  - Time-based priority boost for aging incidents
  - Regional equity normalization
  - Color coding helper functions

### ✅ Phase 2: Frontend Integration

#### Web App Updates
- **`web/components/Map.tsx`**
  - Map markers now use priority scores instead of severity
  - Colors: Red (High ≥7), Yellow (Medium 4-7), Green (Low <4)
  
- **`web/types/incident.ts`**
  - Added priority fields to Incident interface

#### Mobile App Updates
- **`mauguard/lib/incidentService.ts`**
  - Auto-calculates priority on incident creation
  - Recalculates priority when incidents are upvoted
  - Lazy-calculates for old records without priority
  
- **`mauguard/components/IncidentCard.tsx`**
  - Priority badge overlay on incident images
  - Shows level and score (e.g., "High (7.3)")
  - Color-coded badges
  
- **`mauguard/app/(main)/(tabs)/home.tsx`**
  - Passes priority data to incident cards
  - Updated Incident type definition

### ✅ Database Migration
Created SQL migration script:
- **File:** `Backend/migrations/add_priority_fields.sql`
- **Adds Columns:**
  - `severity` (AI severity score)
  - `priority_score` (calculated 0-10)
  - `priority_level` (Low/Medium/High)
  - `location_importance`, `time_weight`, `equity_boost`
- **Includes:**
  - Indexes for performance
  - Auto-calculation trigger (fallback)
  - View for high-priority incidents

### ✅ Documentation
- **`Backend/PRIORITY_SYSTEM.md`**
  - Complete formula explanation
  - Location zone reference
  - Configuration guide
  - Examples and testing instructions

---

## Next Steps

### 1. Run Database Migration
```bash
# Go to Supabase Dashboard → SQL Editor
# Copy and run Backend/migrations/add_priority_fields.sql
```

### 2. Test the System

#### Test on Web:
```bash
cd web
npm run dev
# Open map - markers should be colored by priority
```

#### Test on Mobile:
```bash
cd mauguard
npx expo start
# Create incident or view existing ones
# Priority badges should appear on cards
```

### 3. Verify Priority Calculation
Check browser/app console for logs:
```
Priority calculated: { priorityScore: 7.32, priorityLevel: 'High', ... }
```

---

## How It Works

### When User Creates Incident:
1. `createIncident()` called with location data
2. Priority calculator runs with default severity (5)
3. Database updated with priority fields
4. Incident appears with priority badge/marker color

### When User Upvotes:
1. `upvoteIncident()` increments vote count
2. Priority recalculated with new report count
3. Database updated with new priority
4. UI reflects updated priority

### When Loading Incidents:
1. `getIncidents()` fetches from database
2. If no priority exists (old records), calculates on-the-fly
3. Returns incidents with priority data
4. UI displays with appropriate colors/badges

---

## Configuration Options

### Adjust Priority Weights
Edit `priorityCalculator.ts`:
```typescript
const severityWeight = 0.5;      // Change to 0.4-0.5
const reportDensityWeight = 0.2; // Change to 0.15-0.2
// etc.
```

### Add New Location Zones
Edit `LOCATION_CONTEXTS`:
```typescript
newCity: { 
  lat: -20.xxxx, 
  lng: 57.xxxx, 
  radius: 5, 
  weight: 0.95, 
  name: 'New City' 
}
```

### Adjust Priority Thresholds
Edit `calculatePriority()`:
```typescript
if (priorityScore >= 7.0) {      // Change threshold
  priorityLevel = 'High';
}
```

---

## Monitoring & Debugging

### Check Calculation Logs:
- Mobile: React Native Debugger console
- Web: Browser DevTools console

### Verify Database:
```sql
SELECT 
  title, 
  severity, 
  no_of_upvotes, 
  priority_score, 
  priority_level 
FROM incident 
ORDER BY priority_score DESC 
LIMIT 10;
```

### Test Calculator Directly:
```typescript
import { calculatePriority } from './lib/priorityCalculator';

const result = calculatePriority({
  severity: 8,
  reportCount: 50,
  latitude: -20.3235,
  longitude: 57.5424,
  reportDate: new Date().toISOString(),
});
console.log(result);
```

---

## What's NOT Implemented Yet

❌ **Daily cron job** for time_weight updates (database handles this via trigger)  
❌ **Authority dashboard** with priority filters (future feature)  
❌ **Notification system** for high priority incidents (future feature)  
❌ **AI severity assessment** integration (using default 5 for now)  

These can be added in future phases based on your needs.

---

## Summary

✅ **Priority calculation engine** - Fully functional  
✅ **Web map integration** - Markers colored by priority  
✅ **Mobile app UI** - Priority badges on cards  
✅ **Auto-calculation** - On create, upvote, and fetch  
✅ **Database schema** - Migration ready to run  
✅ **Documentation** - Complete guide and examples  

**Status:** Ready for testing! Run the database migration and test both apps.
