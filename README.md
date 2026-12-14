# CARVO — Find Your Next Drive.
Used-car marketplace for Egypt. React + TypeScript + Vite, Supabase (Postgres, Auth, Storage, RLS). Arabic (RTL) and English, light and dark themes.

## 1. Just look at it (no install)
Double-click **carvo-demo.html** (included next to this zip). It runs on built-in sample data. Nothing is saved; refresh resets it.

## 2. Run the demo locally (needs Node.js 18+)
```
npm install
npm run demo
```
Open the address it prints (usually http://localhost:5173). You are signed in as a demo admin. Any email/password works.

## 3. Run the real app with a database
(Sign-in uses mobile number + password like the design. In Supabase enable Authentication → Providers → Phone (with an SMS provider) and Google. Without an SMS provider, phone sign-up cannot send codes.)
1. Create a free project at supabase.com.
2. SQL Editor → paste and run `supabase/migrations/001_schema.sql`.
3. (Dev only) sign up in the app once, then run `supabase/seed/002_demo_cars.sql` for sample listings.
4. Copy `.env.example` to `.env` and fill in your Project URL and anon key (Settings → API). Never use the service-role key here.
5. Authentication → URL Configuration: add `http://localhost:5173` and your production URL; keep email confirmation on.
6. Make yourself admin: `update profiles set roles='{admin}' where id='<your user id>';`
7. `npm install && npm run dev`

## 4. Other commands
- `npm test` — unit tests (validation, uploads, filters, formatting)
- `npm run build` — production build into `dist/` (deploy to Netlify, Vercel or Cloudflare Pages; route all paths to index.html)
- `npm run build:demo` — rebuild the single-file demo

## 5. Where things are
`src/pages` screens · `src/services` data and validation · `src/context` theme, language, auth · `supabase/` database · `docs/` requirements, diagrams, API, testing, deployment · `tests/` unit tests

## 6. Screens (from the supplied prototype)
Splash · Login · Home · Listing · Details · Sell with assistant · Valuation result · Dashboard · Favorites. Desktop shows a top bar; below 800 px it switches to the mobile layout with a bottom tab bar. The valuation compares against real active listings (same model, year ±2) and says so when there is not enough data.

## 7. Not built yet
Edit-listing form, saved-search screen, recently viewed, extra Explore filters (model, body, colour, condition, seller type), brand/model admin editors, growth charts, automatic expiry job, database-level and end-to-end tests.
