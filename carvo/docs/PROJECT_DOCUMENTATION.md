# CARVO — Project Documentation
## 1. Requirements & SRS
**Purpose:** online marketplace for used cars in Egypt (EGP, Arabic RTL + English). **Users:** Buyer, Individual Seller, Dealer, Administrator (a user may hold several roles).
**Functional requirements**
| ID | Requirement |
|----|-------------|
| FR1 | Register, login, logout, forgot/reset password, email verification |
| FR2 | Search/filter/sort/paginate listings (brand, price, year, mileage, transmission, fuel, city, keyword) |
| FR3 | Car details: gallery, specs, seller, call/WhatsApp, inquiry, report, similar cars, view counter |
| FR4 | 7-step sell wizard; images validated (JPG/PNG/WebP ≤5 MB); new listings are Pending |
| FR5 | Seller manages own listings: pause, reactivate, mark sold, delete |
| FR6 | Favorites (persistent) and compare up to 3 cars with differences highlighted |
| FR7 | Dashboard: stats, listings, inquiries, notifications, profile |
| FR8 | Admin: approve/reject, feature, mark sold, delete, suspend/activate users, reports, activity log, charts |
**Non-functional:** security (RLS, server-side constraints, no secrets in client), responsive (≤800 px layout), accessibility (labels, focus ring, aria-live toasts, reduced motion), performance (indexes, pagination, lazy images), maintainability (service layer, typed schemas), i18n (RTL).
## 2. Architecture
```mermaid
flowchart LR
  B[Browser: React + TS + Vite] -->|anon key + JWT| S[Supabase API]
  S --> A[Auth] & D[(PostgreSQL + RLS + triggers)] & ST[Storage car-images]
```
Layers: `pages/` (UI) → `services/` (zod validation, queries) → Supabase. Authorization lives in Postgres (RLS policies, `is_admin()`, `guard_car`, `guard_profile`).
## 3. Use cases
```mermaid
flowchart LR
  Buyer((Buyer)) --- UC1[Search cars] & UC2[View details] & UC3[Favorite / compare] & UC4[Send inquiry / report]
  Seller((Seller)) --- UC5[Create listing] & UC6[Manage listings] & UC7[View inquiries]
  Admin((Admin)) --- UC8[Approve/reject] & UC9[Suspend users] & UC10[View analytics & logs]
```
## 4. Activity — publish a listing
```mermaid
flowchart TD
  A[Fill wizard] --> V{Valid?} -- no --> A
  V -- yes --> U[Upload images] --> P[Insert car: Pending] --> R{Admin review}
  R -- approve --> L[Active] ; R -- reject --> X[Rejected + reason]
```
## 5. Sequence — create listing
```mermaid
sequenceDiagram
  participant U as Seller
  participant W as Web app
  participant DB as Postgres/RLS
  participant ST as Storage
  U->>W: Submit wizard
  W->>W: zod validate
  W->>DB: insert cars (status forced to pending by trigger)
  W->>ST: upload to {uid}/{carId}/...
  W->>DB: insert car_images
  DB-->>W: ok
```
## 6. Class diagram (service layer)
```mermaid
classDiagram
  class CarsService{searchCars() toggleFavorite() recordView() setListingStatus()}
  class ListingsService{createListing() getCarBySlug() sendInquiry() reportCar() adminSetStatus() adminSuspend()}
  class AuthService{register() login() logout() forgotPassword() resetPassword()}
  CarsService --> Supabase
  ListingsService --> Supabase
  AuthService --> Supabase
```
## 7. ERD & schema
See `docs/ARCHITECTURE.md` (ERD) and `supabase/migrations/001_schema.sql` (11 tables, FKs, checks, indexes, RLS).
## 8. API (Supabase PostgREST via services)
| Operation | Call | Access |
|-----------|------|--------|
| Search cars | `GET cars?status=eq.active&...` | public |
| Create listing | `POST cars` + storage upload | authenticated; status forced `pending` |
| Update status | `PATCH cars` | owner (active↔paused, →sold) or admin (any) |
| Views | `rpc increment_views(p_car)` | public, active cars only |
| Favorites | `POST/DELETE favorites` | owner only |
| Inquiry | `POST inquiries` | public; read by seller/buyer/admin |
| Admin actions | `PATCH cars/profiles`, `POST admin_activity_logs` | `is_admin()` only |
## 9. Testing
`npm test` runs Vitest: listing/register/login validation, upload type/size rules, filter defaults, EGP formatting (8 tests passing). Authorization is enforced by DB policies; verify them with the manual checklist below on a real Supabase project:
1. User B cannot update/delete user A's car (expect 0 rows / error).
2. Non-admin cannot set `status='active'` on insert or update.
3. Non-admin cannot change own `roles`, `is_verified`, `is_suspended`.
4. Anonymous user sees only `active` cars; sellers see their own pending cars.
5. Upload to another user's storage folder is rejected; a PDF upload is rejected.
Core journey: register → verify email → sell → admin approves → appears in Explore → favorite → compare → inquiry → seller sees it.
## 10. Deployment
1. Create a Supabase project; run `001_schema.sql` (and optionally `seed/002_demo_cars.sql` in development only).
2. Auth settings: enable email confirmation, set Site URL and redirect URLs (`/login`, `/reset-password`), enable leaked-password protection and rate limits.
3. `cp .env.example .env`, fill URL + anon key. Never use the service-role key in the client.
4. `npm i && npm run build`; deploy `dist/` to Netlify/Vercel/Cloudflare Pages with SPA fallback to `index.html`.
5. Promote the first admin: `update profiles set roles='{admin}' where id='<uuid>';`
6. Optional: schedule `update cars set status='expired' where status='active' and expires_at < now();` with pg_cron.
## 11. Future (schema-ready, not implemented)
Payments, dealer subscriptions, paid featured listings, inspection services.
## 12. Known limits
Listing edit form, saved-search UI, recently-viewed list, model/body/colour/condition/seller-type filters in Explore, per-user growth charts and the brand/model admin editors are not built yet. Database columns and policies for them exist.
