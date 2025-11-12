/**
 * Simple Node.js seeder for Supabase (uses service_role or anon key depending on use).
 *
 * Usage:
 *   Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (recommended for server-side scripts)
 *   or SUPABASE_URL and SUPABASE_ANON_KEY (if using anon key for testing) in a local .env file.
 *
 *   node supabase/seed.js
 *
 * IMPORTANT: Do NOT commit your service_role key. Use `.env.local` and add it to .gitignore.
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');

// Load .env.local first (preferred), then fallback to .env
const localEnvPath = path.join(process.cwd(), '.env.local');
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
  console.log('Loaded environment variables from .env.local');
} else if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
  console.log('Loaded environment variables from .env');
} else {
  // still attempt to use process.env
  dotenv.config();
  console.log('No .env.local or .env file found — using process.env');
}

// Accept multiple possible env var names (NEXT_PUBLIC variants included)
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_KEY;

function mask(s) {
  if (!s) return 'MISSING';
  if (s.length <= 10) return s;
  return `${s.slice(0, 6)}…${s.slice(-4)}`;
}

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('\nPlease set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_KEY/SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY) in .env.local or .env');
  console.error('Detected values:');
  console.error(`  SUPABASE_URL = ${mask(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)}`);
  console.error(`  SUPABASE_SERVICE_ROLE_KEY = ${mask(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY
  )}`);
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  // Use explicit fetch for Node environments if needed
});

async function seed() {
  try {
    const incidents = [
      {
        title: 'Faulty Wire',
        thumbnail: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop',
        number_of_reports: 28,
        latitude: -20.3235,
        longitude: 57.5424,
        address: 'Royal Rd, Ernest Florent',
        no_of_upvotes: 208,
        report_date: new Date().toISOString(),
        severity: 8,
        status: 'reported'
      },
      {
        title: 'Large Pothole',
        thumbnail: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
        number_of_reports: 15,
        latitude: -20.3280,
        longitude: 57.5380,
        address: 'Sir Seewoosagur Ramgoolam St',
        no_of_upvotes: 142,
        report_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        severity: 6,
        status: 'validated'
      },
      {
        title: 'Water Leak',
        thumbnail: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&h=300&fit=crop',
        number_of_reports: 42,
        latitude: -20.3200,
        longitude: 57.5450,
        address: 'Chasteauneuf Ave',
        no_of_upvotes: 356,
        report_date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        severity: 9,
        status: 'in-progress'
      },
      {
        title: 'Road Damage',
        thumbnail: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
        number_of_reports: 8,
        latitude: -20.3150,
        longitude: 57.5300,
        address: 'Avenue des Immortelles',
        no_of_upvotes: 67,
        report_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        severity: 4,
        status: 'reported'
      },
      {
        title: 'Exposed Cable',
        thumbnail: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop',
        number_of_reports: 19,
        latitude: -20.3300,
        longitude: 57.5500,
        address: 'Pope Hennessy St',
        no_of_upvotes: 183,
        report_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        severity: 7,
        status: 'validated'
      },
      {
        title: 'Pipe Burst',
        thumbnail: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&h=300&fit=crop',
        number_of_reports: 53,
        latitude: -20.3250,
        longitude: 57.5350,
        address: 'Reverend Lebrun St',
        no_of_upvotes: 489,
        report_date: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        severity: 10,
        status: 'in-progress'
      },
      {
        title: 'Deep Pothole',
        thumbnail: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop',
        number_of_reports: 11,
        latitude: -20.3180,
        longitude: 57.5460,
        address: 'Boundary Rd',
        no_of_upvotes: 94,
        report_date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        severity: 5,
        status: 'reported'
      }
    ];

  console.log('Inserting', incidents.length, 'incidents...');

  // Insert into the `incident` table (schema uses singular `incident` with columns shown in your SQL)
  const { error } = await supabase.from('incident').insert(incidents);

    if (error) {
      console.error('Seed error:', error);
      process.exit(1);
    }

    console.log('Seed completed successfully.');
  } catch (err) {
    console.error('Unexpected error', err);
    process.exit(1);
  }
}

seed();
