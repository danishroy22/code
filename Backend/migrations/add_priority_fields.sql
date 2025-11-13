-- Add priority calculation fields to incident table
-- Run this migration in your Supabase SQL Editor

ALTER TABLE incident
ADD COLUMN IF NOT EXISTS severity DECIMAL(3,1) DEFAULT 5.0,
ADD COLUMN IF NOT EXISTS priority_score DECIMAL(4,2),
ADD COLUMN IF NOT EXISTS priority_level TEXT CHECK (priority_level IN ('Low', 'Medium', 'High')),
ADD COLUMN IF NOT EXISTS location_importance DECIMAL(3,2),
ADD COLUMN IF NOT EXISTS time_weight DECIMAL(3,2),
ADD COLUMN IF NOT EXISTS equity_boost DECIMAL(4,2);

-- Add comments for documentation
COMMENT ON COLUMN incident.severity IS 'AI-assessed severity score (1-10)';
COMMENT ON COLUMN incident.priority_score IS 'Calculated priority score (0-10) based on weighted factors';
COMMENT ON COLUMN incident.priority_level IS 'Priority level: Low (<4), Medium (4-7), High (>=7)';
COMMENT ON COLUMN incident.location_importance IS 'Location importance weight (0-1)';
COMMENT ON COLUMN incident.time_weight IS 'Time-based priority weight (0-1)';
COMMENT ON COLUMN incident.equity_boost IS 'Regional equity boost score (0-10)';

-- Create index on priority_score for faster sorting/filtering
CREATE INDEX IF NOT EXISTS idx_incident_priority_score ON incident(priority_score DESC);
CREATE INDEX IF NOT EXISTS idx_incident_priority_level ON incident(priority_level);

-- Optional: Create a view for high-priority incidents
CREATE OR REPLACE VIEW high_priority_incidents AS
SELECT *
FROM incident
WHERE priority_level = 'High'
  AND status != 'resolved'
ORDER BY priority_score DESC;

-- Optional: Function to auto-calculate priority on insert/update
-- This is a backup in case the app doesn't set it
CREATE OR REPLACE FUNCTION calculate_incident_priority()
RETURNS TRIGGER AS $$
BEGIN
  -- Only recalculate if priority_score is NULL
  IF NEW.priority_score IS NULL THEN
    -- Default calculation if not set by app
    -- This ensures old records get a basic priority
    NEW.priority_score := COALESCE(NEW.severity, 5.0) * 0.5;
    
    IF NEW.priority_score >= 7.0 THEN
      NEW.priority_level := 'High';
    ELSIF NEW.priority_score >= 4.0 THEN
      NEW.priority_level := 'Medium';
    ELSE
      NEW.priority_level := 'Low';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-calculate priority
DROP TRIGGER IF EXISTS trigger_calculate_priority ON incident;
CREATE TRIGGER trigger_calculate_priority
  BEFORE INSERT OR UPDATE ON incident
  FOR EACH ROW
  EXECUTE FUNCTION calculate_incident_priority();

-- Update existing records with default priority
UPDATE incident
SET 
  severity = COALESCE(severity, 5.0),
  priority_score = COALESCE(severity, 5.0) * 0.5,
  priority_level = CASE
    WHEN COALESCE(severity, 5.0) * 0.5 >= 7.0 THEN 'High'
    WHEN COALESCE(severity, 5.0) * 0.5 >= 4.0 THEN 'Medium'
    ELSE 'Low'
  END
WHERE priority_score IS NULL;
