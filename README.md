# VELORA

A little space for everything.

## Project Overview
VELORA is a digital library, file‑storage workspace and marketplace. It provides an **admin dashboard** for managing folders, uploads and pricing, and a **user dashboard** for discovering and purchasing resources.

The core stack:
- **Backend** – Node.js, Express, Supabase (PostgreSQL + Storage) for persistence and authentication.
- **Frontend** – React + Vite (planned). The frontend code lives in the `frontend/` directory.
- **Payments** – Razorpay (test mode) integration (placeholder).

## Repository Structure
```
Velora/
├─ backend/          # Express API server
│   └─ src/
│       └─ index.js   # Entry point
├─ frontend/         # React app (Vite) – see setup notes below
│   ├─ src/
│   │   ├─ main.jsx
│   │   └─ App.jsx
│   └─ index.html
├─ supabase/         # Supabase migrations & seed
│   ├─ migrations/
│   └─ seed.sql
├─ .env.example      # Environment variable template
├─ .gitignore
├─ README.md
└─ IMPLEMENTATION_STATUS.md
```

## Prerequisites
- **Node.js** (v24+) – already available.
- **npm** – for installing server and client dependencies.
- A **Supabase project** (free tier works). You need the URL, `ANON_KEY` and `SERVICE_ROLE_KEY`.
- (Optional) **Razorpay** test credentials for payments.

## Setup Instructions
1. **Clone the repository**
   ```bash
   git clone <repo‑url>
   cd Velora
   ```
2. **Create a `.env` file** from the example and fill in your Supabase credentials:
   ```bash
   cp .env.example .env
   ```
   ```dotenv
   # .env
   SUPABASE_URL=your-supabase-url
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   JWT_SECRET=replace-with-strong-secret
   PORT=4000
   ```
3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```
4. **Run database migrations (Supabase CLI required)** – optional if you already have the tables.
   ```bash
   supabase db reset   # clears and applies migrations
   supabase db seed    # runs supabase/seed.sql
   ```
5. **Start the backend server**
   ```bash
   npm run dev   # http://localhost:4000
   ```
6. **Frontend (React) – first‑time setup**
   The frontend depends on packages from npm registry. If you have internet access, run:
   ```bash
   cd ../frontend
   npm install
   npm run dev   # http://localhost:5173
   ```
   If you cannot reach npm (offline environment), the frontend cannot be built automatically. In that case you can serve the static placeholder page that ships with the backend (`backend/src/index.js` falls back to `frontend/public/index.html`).
   You may later install the frontend on a machine with internet and copy the built `dist/` folder into `frontend/public/`.

## Demo Accounts
| Role  | Email | Password |
|-------|-------|----------|
| ADMIN | admin@velora.demo | VeloraAdmin@123 |
| USER  | user@velora.demo  | VeloraUser@123 |

These accounts are seeded into Supabase via `supabase/seed.sql` (run the seed step above).

## Important Notes
- **No local database** – all data lives in Supabase. The backend only needs the service‑role key for privileged operations.
- **Never commit secrets** – `.env` is ignored by `.gitignore`.
- **Payments** – Razorpay integration is stubbed; configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env` when ready.
- **Static fallback** – if the React build is unavailable, the server still serves a minimal landing page.

## Development Commands
- Backend dev: `npm run dev` (in `backend/`)
- Frontend dev: `npm run dev` (in `frontend/`)
- Backend lint / test – not yet implemented.

## Future Work (MVP to‑Do)
- Complete folder and file CRUD endpoints.
- Implement Supabase RLS policies.
- Build the full React UI (dashboard, marketplace, animations).
- Wire up Razorpay payment flow.
- Add unit / integration tests.
- Populate `IMPLEMENTATION_STATUS.md` with progress.

---
*This repository follows the non‑negotiable rules outlined in the specification – no heavy local databases, no Docker, no hard‑coded secrets, and a clear migration‑first approach.*
