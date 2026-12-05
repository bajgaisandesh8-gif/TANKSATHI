# TankSathi

## Project Overview

TankSathi is a digital service-booking and maintenance-management platform that connects households, hotels, hostels, schools, and businesses with local service providers for water tank cleaning and septic tank maintenance.

The platform simplifies the process of discovering services, requesting bookings, coordinating service providers, making payments, and maintaining service records.

## Features

### Customer Features
- **Registration & Login**: Email/password authentication via Supabase Auth
- **Service Discovery**: Browse water tank cleaning and septic tank maintenance services
- **Booking**: Create bookings with address selection, date/time scheduling, and requirements
- **Demo QR Payment**: Demo payment flow with no real money transfer
- **Booking History**: Track all bookings with status updates
- **Profile Management**: Update user profile information

### Provider Features
- **Provider Registration**: Register as a service provider with verification status
- **Provider Dashboard**: Manage service offerings and booking requests
- **Booking Requests**: Accept/reject booking requests from customers
- **Service Management**: Add/remove services with pricing
- **Earnings Overview**: View earnings from completed bookings

### Admin Features
- **User Management**: View and manage registered customers and providers
- **Provider Verification**: Approve/reject provider applications
- **Booking Monitoring**: View all bookings across the platform
- **Payment Monitoring**: View payment records and statuses
- **Service Management**: Manage service categories

## Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS, React Router DOM
- **Backend**: Node.js, Express.js
- **Database**: Supabase PostgreSQL (Row Level Security)
- **Authentication**: Supabase Auth
- **Styling**: Lucide React icons, Tailwind design tokens
- **Validation**: Zod (backend request validation)

## Folder Structure

```
tanksathi/
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── config/    # Environment configuration
│   │   ├── controllers/ # Route handlers
│   │   ├── middleware/ # Auth and error middleware
│   │   ├── routes/    # API routes (/health, /auth/me)
│   │   ├── services/  # Business logic
│   │   ├── validators/ # Zod validation schemas
│   │   ├── app.js     # Express app setup
│   │   └── server.js  # Server entry point
│   └── package.json
├── frontend/          # React + Vite UI
│   ├── src/
│   │   ├── App.jsx    # Main router with all routes
│   │   ├── main.jsx   # React root
│   │   ├── index.css  # Tailwind directives
│   │   ├── lib/supabase.js # Supabase client
│   │   ├── pages/     # 16+ page components
│   │   ├── components/ # Reusable UI components
│   │   ├── lib/       # Supabase client
│   │   ├── hooks/     # Custom React hooks
│   │   ├── services/  # API services
│   │   ├── lib/       # Supabase configuration
│   │   └── main.jsx
│   ├── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── database/          # SQL migrations
│   ├── migrations/    # 001-005 security hardening
│   └── schema.sql
├── docs/              # Project documentation
│   ├── supabase-setup.md
│   └── IMPLEMENTATION_STATUS.md
└── .gitignore
```

## Installation

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Supabase project account

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
# App available at http://localhost:5173
```

### Backend Setup
```bash
cd backend
npm install
npm run dev
# API available at http://localhost:5000/api/v1
```

## Environment Variables

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env` and set:
- `VITE_API_BASE_URL`: Backend API base URL (default: `http://localhost:5000/api/v1`)
- `VITE_APP_NAME`: Application name (`TankSathi`)
- `VITE_DEFAULT_CITY`: Initial market (`Biratnagar, Nepal`)
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Supabase project publishable/anon key

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and set:
- `NODE_ENV`: `development`, `test`, or `production` (default: `development`)
- `PORT`: Express port (default: `5000`)
- `CLIENT_URL`: Allowed CORS origin (`http://localhost:5173`)
- `DEFAULT_CITY`: Initial market (`Biratnagar, Nepal`)
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_PUBLISHABLE_KEY`: Supabase project publishable/anon key
- `SUPABASE_SECRET_KEY`: Supabase secret key (optional; used only by admin client for privileged operations)

## Supabase Setup

### Required Migrations (already executed)
1. `001_initial_schema.sql` - Extensions, 10 tables, constraints, indexes
2. `002_auth_triggers_and_helpers.sql` - Auth triggers, RBAC helpers, guards
3. `003_rls_policies_and_storage.sql` - RLS policies, public_providers view, storage bucket
4. `004_seed_services.sql` - Water Tank Cleaning and Septic Tank Maintenance

### Security Hardening Migration (005)
Migration `005_security_hardening.sql` addresses:
- `set_updated_at()` function with explicit `search_path = pg_catalog, public`
- Indexes on `bookings.provider_service_id` and `bookings.address_id`
- Documentation of `public_providers` column exposure

To apply migration 005 against your Supabase project:
```bash
# Using Supabase CLI
supabase db execute --file database/migrations/005_security_hardening.sql
```
**Note**: Migration 005 assumes migrations 001-004 are already applied. Do not reset or recreate the Supabase project.

## First Admin Account Creation

**Important**: No admin account exists by default. New users register as 'customer' role. To create the first admin account:

### Method: SQL Editor (Supabase Dashboard)

1. **Register a new user** via the Supabase Auth signup flow (or use an existing user)
2. **Get the user's ID** from the auth.users table or profile
3. **Run the following SQL** in the Supabase SQL Editor (using the service-role key):

```sql
UPDATE public.profiles
SET role = 'admin', account_status = 'active'
WHERE id = '<user-id>';
```

Replace `<user-id>` with the actual auth user ID.

### Verification
After running the SQL, the user can:
- Log in to the TankSathi frontend
- Select 'admin' as their role (or have it set automatically)
- Access admin dashboard at `/admin`
- Manage users, providers, bookings, and payments

### Security Notes
- **Never** hardcode admin credentials in the frontend or environment variables
- **Never** allow public signup to assign the 'admin' role directly
- Admin privileges are enforced by the database RLS policies (`profiles_update_own_or_admin` uses `public.is_admin()`)
- The `is_admin()` function checks `role = 'admin' AND account_status = 'active'` in the profiles table
- Use the Supabase SQL editor with the service-role key for one-time setup only

## Demo Payment Explanation

The payment system includes a **DEMO QR payment flow** for testing and demonstration purposes:

- **No real money is transferred** - this is a simulation only
- **Clearly labelled** as "DEMO PAYMENT" throughout the UI
- **Demo QR code** displayed with reference `TS-DMO-XXXXXXXX`
- **Three states**: pending → processing → completed/failed
- **Explicit warning**: "No real money will be transferred. This is a demonstration only."
- **Stored with `demo: true` flag** in localStorage (`tanksathi-demo-payments`)
- **Architecture designed for future eSewa integration**

**Important**: Never mark a booking as genuinely paid based on an unverified client-side request. Always verify payment on the backend before updating booking status. The demo component includes an admin note reminding developers to replace it with real eSewa integration.

## Local Development

Run both terminals:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

Open http://localhost:5173 to access the application.

## Available Scripts

### Frontend
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Backend
- `npm run dev` - Start Express with nodemon
- `npm start` - Start production server

## Project Status

**Version**: 1.0 - Development Phase  
**Market**: Biratnagar, Nepal  
**Core Features**: Customer registration/login, service browsing, booking, demo payment, booking history  
**Pending**: Full admin/provider workflows, Supabase integration, backend API routes

## Security

- Supabase Auth for authentication
- Row Level Security (RLS) on all database tables
- Environment variables for secrets (never commit real .env files)
- HTTPS required for production
- Admin privileges enforced by database, not frontend
- Demo payment clearly marked as simulation only

## Contact

Built with ❤️ for the TankSathi maintenance-service marketplace.