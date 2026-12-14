# CARVO Architecture & Roadmap
React + TS + Vite → service layer (`src/services`) → Supabase (Auth, Postgres + RLS, Storage). Authorization is enforced in the database (RLS + guard triggers), never only in the UI.

```mermaid
erDiagram
  profiles ||--o{ cars : sells
  brands ||--o{ models : has
  models ||--o{ cars : describes
  cars ||--o{ car_images : has
  profiles ||--o{ favorites : saves
  cars ||--o{ favorites : in
  cars ||--o{ inquiries : receives
  cars ||--o{ reports : flagged_by
  profiles ||--o{ notifications : gets
  profiles ||--o{ saved_searches : owns
  profiles ||--o{ admin_activity_logs : performs
```

## Status
Done: schema, RLS, privilege guards, storage rules, seed brands/models, filter service, i18n/RTL base, design tokens.
Next, one module at a time: 1 Auth + routes, 2 Home + Explore, 3 Car details, 4 Sell wizard + uploads, 5 Dashboard, 6 Favorites/compare, 7 Admin, 8 Tests, 9 SRS/diagrams/API/deploy docs.
Out of scope by design: payments, subscriptions, paid featured listings, inspection services (schema leaves room for them).
Setup: create a Supabase project, run `001_schema.sql`, copy `.env.example` to `.env`, then `npm i && npm run dev`.

## Update 3: all core modules built; see PROJECT_DOCUMENTATION.md
## Update 2
Built: app shell, theme/language/toast context, auth (register, login, logout, forgot password, role guard), Home, Explore (all DB-backed filters, sort, pagination, favorites, skeleton/empty/error states).
Remaining: Car details + inquiry/report, Sell wizard + uploads, Dashboard, Favorites/Compare, Admin, reset-password page, tests, SRS/diagrams/API/deploy docs.
