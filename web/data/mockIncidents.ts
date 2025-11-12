import { Incident } from '@/types/incident';

export const mockIncidents: Incident[] = [
  {
    id: 1,
    type: 'cable',
    title: 'Faulty Wire',
    severity: 8,
    coordinates: [-20.3235, 57.5424], // Curepipe center [lng, lat]
    image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop',
    location: 'Royal Rd, Ernest Florent',
    reportCount: 28,
    upvotes: 208,
    age: '1 day',
    status: 'reported'
  },
  {
    id: 2,
    type: 'pothole',
    title: 'Large Pothole',
    severity: 6,
    coordinates: [-20.3280, 57.5380],
    image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
    location: 'Sir Seewoosagur Ramgoolam St',
    reportCount: 15,
    upvotes: 142,
    age: '3 days',
    status: 'validated'
  },
  {
    id: 3,
    type: 'leak',
    title: 'Water Leak',
    severity: 9,
    coordinates: [-20.3200, 57.5450],
    image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&h=300&fit=crop',
    location: 'Chasteauneuf Ave',
    reportCount: 42,
    upvotes: 356,
    age: '2 hours',
    status: 'in-progress'
  },
  {
    id: 4,
    type: 'pothole',
    title: 'Road Damage',
    severity: 4,
    coordinates: [-20.3150, 57.5300],
    image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
    location: 'Avenue des Immortelles',
    reportCount: 8,
    upvotes: 67,
    age: '1 week',
    status: 'reported'
  },
  {
    id: 5,
    type: 'cable',
    title: 'Exposed Cable',
    severity: 7,
    coordinates: [-20.3300, 57.5500],
    image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop',
    location: 'Pope Hennessy St',
    reportCount: 19,
    upvotes: 183,
    age: '5 days',
    status: 'validated'
  },
  {
    id: 6,
    type: 'leak',
    title: 'Pipe Burst',
    severity: 10,
    coordinates: [-20.3250, 57.5350],
    image: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&h=300&fit=crop',
    location: 'Reverend Lebrun St',
    reportCount: 53,
    upvotes: 489,
    age: '30 minutes',
    status: 'in-progress'
  },
  {
    id: 7,
    type: 'pothole',
    title: 'Deep Pothole',
    severity: 5,
    coordinates: [-20.3180, 57.5460],
    image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
    location: 'Boundary Rd',
    reportCount: 11,
    upvotes: 94,
    age: '4 days',
    status: 'reported'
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
