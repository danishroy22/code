export type IncidentType = 'pothole' | 'leak' | 'cable';

export type IncidentStatus = 'reported' | 'validated' | 'in-progress' | 'resolved';

export interface Incident {
  id: number;
  type: IncidentType;
  title: string;
  severity: number; // 1-10 scale (AI-assessed severity)
  coordinates: [number, number]; // [longitude, latitude]
  image: string;
  location: string;
  reportCount: number;
  upvotes: number;
  age: string;
  status: IncidentStatus;
  reportDate?: string; // ISO date string
  
  // Priority calculation fields (computed)
  priorityScore?: number; // 0-10 calculated priority
  priorityLevel?: 'Low' | 'Medium' | 'High';
  locationImportance?: number;
  timeWeight?: number;
  equityBoost?: number;
}

