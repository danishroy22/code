import { Incident } from '@/types/incident';

export const mockIncidents: Incident[] = [
  {
    incident_id: 1,
    type: 'cable',
    title: 'Faulty Wire',
    severity: 8,
    latitude: 57.5424,
    longitude: -20.3235,
    image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop',
    address: 'Royal Rd, Ernest Florent',
    number_of_reports: 28,
    no_of_upvotes: 208,
    age: '1 day',
    status: 'not_started',
    report_date: new Date().toISOString()
  },
  {
    incident_id: 2,
    type: 'pothole',
    title: 'Large Pothole',
    severity: 6,
    latitude: 57.5380,
    longitude: -20.3280,
    image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
    address: 'Sir Seewoosagur Ramgoolam St',
    number_of_reports: 15,
    no_of_upvotes: 142,
    age: '3 days',
    status: 'not_started',
    report_date: new Date().toISOString()
  },
  {
    incident_id: 3,
    type: 'leak',
    title: 'Water Leak',
    severity: 9,
    latitude: 57.5450,
    longitude: -20.3200,
    image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&h=300&fit=crop',
    address: 'Chasteauneuf Ave',
    number_of_reports: 42,
    no_of_upvotes: 356,
    age: '2 hours',
    status: 'in_progress',
    report_date: new Date().toISOString()
  },
  {
    incident_id: 4,
    type: 'pothole',
    title: 'Road Damage',
    severity: 4,
    latitude: 57.5300,
    longitude: -20.3150,
    image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
    address: 'Avenue des Immortelles',
    number_of_reports: 8,
    no_of_upvotes: 67,
    age: '1 week',
    status: 'not_started',
    report_date: new Date().toISOString()
  },
  {
    incident_id: 5,
    type: 'cable',
    title: 'Exposed Cable',
    severity: 7,
    latitude: 57.5500,
    longitude: -20.3300,
    image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop',
    address: 'Pope Hennessy St',
    number_of_reports: 19,
    no_of_upvotes: 183,
    age: '5 days',
    status: 'not_started',
    report_date: new Date().toISOString()
  },
  {
    incident_id: 6,
    type: 'leak',
    title: 'Pipe Burst',
    severity: 10,
    latitude: 57.5350,
    longitude: -20.3250,
    image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&h=300&fit=crop',
    address: 'Reverend Lebrun St',
    number_of_reports: 53,
    no_of_upvotes: 489,
    age: '30 minutes',
    status: 'in_progress',
    report_date: new Date().toISOString()
  },
  {
    incident_id: 7,
    type: 'pothole',
    title: 'Deep Pothole',
    severity: 5,
    latitude: 57.5460,
    longitude: -20.3180,
    image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
    address: 'Boundary Rd',
    number_of_reports: 11,
    no_of_upvotes: 94,
    age: '4 days',
    status: 'not_started',
    report_date: new Date().toISOString()
  }
];

// Helper function to get color based on severity
export function getSeverityColor(severity: number): string {
  if (severity <= 3) return '#1BFF52'; // Green (low)
  if (severity <= 6) return '#F0FF1D'; // Yellow (medium)
  return '#FF0000'; // Red (high)
}

// Helper function to get severity label
export function getSeverityLabel(severity: number): string {
  if (severity <= 3) return 'Low';
  if (severity <= 6) return 'Medium';
  return 'High';
}
