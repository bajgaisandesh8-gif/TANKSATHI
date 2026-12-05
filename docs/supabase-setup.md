# TankSathi — Supabase Setup & Database Guide

## 1. Environment Variable Reference

Never commit real `.env` files or expose `SUPABASE_SECRET_KEY` in frontend code.

### Frontend (`frontend/.env`)
Copy [frontend/.env.example](../frontend/.env.example) to `frontend/.env`:

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL (default: `http://localhost:5000/api/v1`) |
| `VITE_APP_NAME` | Application name (`TankSathi`) |
| `VITE_DEFAULT_CITY` | Initial market (`Biratnagar, Nepal`) |
| `VITE_SUPABASE_URL` | Existing Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase project publishable/anon key |

### Backend (`backend/.env`)
Copy [backend/.env.example](../backend/.env.example) to `backend/.env`:

| Variable | Description |
|---|---|
| `NODE_ENV` | `development`, `test`, or `production` |
| `PORT` | Express port (default: `5000`) |
| `CLIENT_URL` | Allowed CORS origin for frontend (`http://localhost:5173`) |
| `DEFAULT_CITY` | Initial market (`Biratnagar, Nepal`) |
| `SUPABASE_URL` | Existing Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase project publishable/anon key |
| `SUPABASE_SECRET_KEY` | Supabase secret/service-role key (optional; used only by `getSupabaseAdminClient()` for privileged operations) |

---

## 2. Database Schema Overview

Migrations live in `database/migrations/` and establish 10 PostgreSQL tables:

| Table | Purpose |
|---|---|
| `profiles` | 1:1 user profiles (`id` references `auth.users`), roles (`customer`, `provider`, `admin`), account and provider verification statuses |
| `addresses` | Customer service locations (defaults to Biratnagar, Morang, Koshi Province; scalable across Nepal) |
| `services` | Platform service categories (`Water Tank Cleaning`, `Septic Tank Maintenance`) |
| `provider_services` | Provider-specific offerings with `NPR` pricing and availability |
| `bookings` | Customer bookings across 7 statuses (`Pending`, `Accepted`, `Rejected`, `Confirmed`, `In Progress`, `Completed`, `Cancelled`) |
| `booking_status_history` | Immutable audit trail auto-populated on booking creation and status updates |
| `payments` | Payment transaction records (`Pending`, `Initiated`, `Completed`, `Failed`, `Refunded`) |
| `reviews` | Customer ratings/reviews restricted to completed bookings (`UNIQUE(booking_id)`) |
| `service_reminders` | Customer maintenance reminders linked to services and addresses |
| `provider_documents` | Private provider verification documents reviewed by admins |

---

## 3. Migration Execution Instructions

Execute the SQL scripts in order against your existing Supabase project (via Supabase SQL Editor or `supabase db push` once linked):

1. [001_initial_schema.sql](../database/migrations/001_initial_schema.sql) — Extensions, `set_updated_at()` trigger, 10 tables, constraints, and indexes.
2. [002_auth_triggers_and_helpers.sql](../database/migrations/002_auth_triggers_and_helpers.sql) — `handle_new_user()` Auth trigger, `is_admin()` / `is_approved_active_provider()` helpers, privileged-field guards, and booking status transition triggers.
3. [003_rls_policies_and_storage.sql](../database/migrations/003_rls_policies_and_storage.sql) — Enables RLS on all 10 tables, creates role-based policies, creates `public_providers` view, and sets up the private `provider-documents` Storage bucket.
4. [004_seed_services.sql](../database/migrations/004_seed_services.sql) — Idempotently seeds `Water Tank Cleaning` and `Septic Tank Maintenance`.

### Admin Provisioning
Public registration forces all new accounts to `customer` (or `provider` with `provider_verification_status = 'pending'`). To promote an existing verified user to `admin`, run a privileged SQL update from the Supabase SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin', provider_verification_status = 'not_applicable'
WHERE email = 'your-admin-email@example.com';
```

---

## 4. Row Level Security (RLS) Overview

- **Customers:** Read/update own profile (cannot change `role` or `account_status`), manage own addresses and reminders, create bookings only for approved active providers, view own bookings/payments, and submit reviews only for their own `Completed` bookings.
- **Providers:** Read/update own profile (cannot change verification status), manage own `provider_services`, view assigned bookings and related addresses/payments (read-only on payments), update only permitted booking statuses, and upload/view only their own `provider_documents` & private Storage folder.
- **Admins:** Verified via `public.is_admin()` (`SECURITY DEFINER`), with access to platform services, provider verification/documents, bookings, payments, and review moderation.
- **Public (`anon`):** Can read active `services`, approved `reviews`, `public_providers` view, and `provider_services` belonging to approved active providers only.

---

## 5. Local Development

```bash
# Terminal 1 — Backend (http://localhost:5000/api/v1)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

Verify backend readiness via `GET http://localhost:5000/api/v1/health`.
