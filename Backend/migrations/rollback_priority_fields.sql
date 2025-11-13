-- Rollback migration: Remove priority calculation fields from incident table
-- Run this in Supabase SQL Editor if you need to reverse the priority system

-- Drop trigger first
DROP TRIGGER IF EXISTS trigger_calculate_priority ON incident;

-- Drop function
DROP FUNCTION IF EXISTS calculate_incident_priority();

-- Drop view
DROP VIEW IF EXISTS high_priority_incidents;

-- Drop indexes
DROP INDEX IF EXISTS idx_incident_priority_score;
DROP INDEX IF EXISTS idx_incident_priority_level;

-- Remove columns (PostgreSQL will handle this safely)
ALTER TABLE incident
DROP COLUMN IF EXISTS severity,
DROP COLUMN IF EXISTS priority_score,
DROP COLUMN IF EXISTS priority_level,
DROP COLUMN IF EXISTS location_importance,
DROP COLUMN IF EXISTS time_weight,
DROP COLUMN IF EXISTS equity_boost;

-- Confirm rollback
SELECT 'Priority system fields removed successfully' AS status;
