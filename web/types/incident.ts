export type IncidentType = 'pothole' | 'leak' | 'cable';

export type IncidentStatus = 'not_started' | 'in_progress' | 'done';

export interface Incident {
  incident_id: number;
  type: IncidentType;
  title: string;
  severity: number; // 1-10 scale (AI-assessed severity)
  latitude: number;
  longitude: number;
  image: string;
  address: string;
  number_of_reports: number;
  no_of_upvotes: number;
  age?: string;
  status: IncidentStatus;
  report_date: string; // ISO date string
  
  // Priority calculation fields (computed)
  priority_score?: number; // 0-10 calculated priority
  priority_level?: 'Low' | 'Medium' | 'High';
  location_importance?: number;
  time_weight?: number;
  equity_boost?: number;
}

