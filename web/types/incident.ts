export type IncidentType = 'pothole' | 'leak' | 'cable';

export type IncidentStatus = 'reported' | 'validated' | 'in-progress' | 'resolved';

export interface Incident {
  id: number;
  type: IncidentType;
  title: string;
  severity: number; // 1-10 scale
  coordinates: [number, number]; // [longitude, latitude]
  image: string;
  location: string;
  reportCount: number;
  upvotes: number;
  age: string;
  status: IncidentStatus;
}
