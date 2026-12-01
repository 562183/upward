# Upward

Free multi-day hike planner: real routes, day-by-day stages, elevation, beds along the way, weather, gear lists, shared plans.

## Stack
- React 18 + Vite, React Router
- MapLibre GL (OpenTopoMap / OpenStreetMap / Esri raster tiles, AWS terrain for 3D)
- Supabase (optional): accounts, saved plans, collaborators, gear lists
- Netlify: hosting, SPA routing, Netlify Forms (contact, host listings, trail requests)

## Data
`npm run data` builds `public/data/` from open sources at build time:
- Routes: OpenStreetMap hiking relations via the Waymarked Trails API
- Elevation: AWS Terrain Tiles (terrarium, zoom 12)
- Huts, hostels, campsites, villages: Overpass API

Add a trail in `src/data/trails.js` (OSM relation id + a start point to orient it).

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your Supabase URL and anon key (optional).
3. In Supabase → SQL Editor, run `supabase/schema.sql`.
4. In Supabase → Authentication → URL configuration, set the Site URL to your domain and add `https://YOUR-DOMAIN/**` to Redirect URLs.
5. `npm run dev`

On Netlify, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables.

## Placeholder branding
"Upward" and `hello@upward.example` are placeholders. Search the codebase for both when the final name and domain are chosen.
