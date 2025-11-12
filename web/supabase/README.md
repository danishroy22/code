# Supabase seeding and usage

This folder contains helper files to seed and connect to your Supabase project for local development.

Files
- `seed.sql` - plain SQL insert statements. Adjust column names if your table uses different names.
- `seed.js` - Node script that inserts the sample incidents using `@supabase/supabase-js`.

How to run the seeder (locally)

1. Create a `.env.local` file in the `web` folder (do not commit this):

```env
SUPABASE_URL=https://hnalgzdfermnigqoqvkw.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here   # or SUPABASE_KEY/SUPABASE_ANON_KEY for quick testing
```

2. Install dependencies (from `web` folder):

```powershell
Set-Location .\web
npm install @supabase/supabase-js dotenv
```

3. Run the seeder:

```powershell
node supabase/seed.js
```

Notes & security
- Prefer using the `service_role` key for server-side scripts because it bypasses RLS and allows inserts. Never ship this key to the browser.
- For client-side fetching (in the app), use the `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SUPABASE_URL` environment variables. These are safe for public use (they're still access-controlled by your DB policies).
- If your table column names differ from the seed, update `seed.sql` and `seed.js` accordingly.

Frontend usage
- The `Map` component in `web/components/Map.tsx` now tries to fetch from the `incidents` table on mount. If fetching fails or returns nothing, it falls back to the static `mockIncidents` in `web/data/mockIncidents.ts`.

Troubleshooting
- If `seed.js` errors with permission issues, use the `service_role` key.
- If the web map does not show DB incidents, check that `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set in `web/.env.local` and restart the Next dev server.
