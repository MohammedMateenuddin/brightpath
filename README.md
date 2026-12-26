# BrightPath — Online Tuition MVP

Mobile-first online tuition website for Classes 1–10 (Maths, Science, English, Hindi, Kannada).

**Stack:** React (Vite) + Tailwind CSS + Recharts · Node.js + Express · Supabase (PostgreSQL) · JWT + bcrypt.

---

## Local Setup

### 1. Database (Supabase)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste and run `server/supabase/schema.sql`.
3. In **Project Settings → API Keys**, copy your Project URL and **`service_role`** (or secret `sb_secret_...`) key.

### 2. Backend (`server/`)
```cmd
cd server
npm install
copy .env.example .env
```
Fill in `server/.env`:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` *(never put this in `client/`)*
- `JWT_SECRET` — generate with:
  ```cmd
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```
- `SEED_TUTOR_NAME`, `SEED_TUTOR_EMAIL`, `SEED_TUTOR_PHONE`, `SEED_TUTOR_PASSWORD`

Create the tutor account (safe to re-run):
```cmd
npm run seed:tutor
```

Start the API server:
```cmd
npm run dev
```
Check: `http://localhost:5000/api/health` → `{"status":"ok","db":"connected"}`.

### 3. Frontend (`client/`)
```cmd
cd client
npm install
npm run dev
```
Open `http://localhost:5173`. Customize brand text, tutor bio, WhatsApp number, and FAQs in `client/src/config/siteConfig.js`.

---

## Simple Deployment (All-in-One on Vercel)

You can deploy **both** the React frontend and the Express API as a single Vercel project (your database stays on Supabase).

1. Push this repo to GitHub (make sure `server/.env` is **not** committed — `.gitignore` blocks it).
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Keep **Root Directory** as default (`.` — do **not** pick `client/` or `server/`). `vercel.json` builds `client/dist` and routes `/api/*` to `api/index.js`.
4. Under **Environment Variables**, add:
   - `SUPABASE_URL` — your Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — your `service_role` / `sb_secret_...` key
   - `JWT_SECRET` — strong random secret (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
   - `CLIENT_ORIGIN` — your live Vercel domain, e.g. `https://brightpath.vercel.app` *(no trailing slash)*
   - *(Leave `VITE_API_URL` unset so frontend calls `/api/...` on the same domain.)*
5. Click **Deploy**, then test `https://your-app.vercel.app/api/health` → `{"status":"ok","db":"connected"}`.
6. Your tutor account already exists in Supabase if you ran `npm run seed:tutor` locally against the same Supabase project.

*(Note: on Vercel serverless, `express-rate-limit` runs in-memory per function instance — fine for MVP burst protection. For strict global rate limiting across all edge instances later, swap to Redis/Upstash.)*

---

## Alternative: Separate Hosts (Render + Vercel)
1. Push your repo to GitHub (confirm `.gitignore` keeps `server/.env` out).
2. Create a new **Web Service** pointing to the `server/` directory:
   - Build command: `npm install`
   - Start command: `npm start`
3. Add environment variables in the host dashboard:
   - `NODE_ENV=production`
   - `PORT=5000` *(or leave host default)*
   - `SUPABASE_URL=...`
   - `SUPABASE_SERVICE_ROLE_KEY=...`
   - `JWT_SECRET=...` *(use a fresh strong secret)*
   - `CLIENT_ORIGIN=https://your-frontend.vercel.app` *(exact frontend URL, no trailing slash)*
4. Copy the deployed backend URL (e.g. `https://brightpath-api.onrender.com`) and verify `/api/health`.

### 2. Deploy Frontend (Vercel or Netlify)
1. Import the same GitHub repo and set the root directory to `client/`.
   - Build command: `npm run build`
   - Output directory: `dist`
2. Add environment variable:
   - `VITE_API_URL=https://brightpath-api.onrender.com` *(no trailing slash)*
3. Add a SPA rewrite rule if using React Router directly on subpaths (`/demo`, `/login`, `/tutor`, `/parent`):
   - **Vercel:** `client/vercel.json` is included.
   - **Netlify:** create `client/public/_redirects` containing `/* /index.html 200`.
4. Deploy, then double-check `CLIENT_ORIGIN` on your backend matches your live frontend URL.

### 3. Seed Tutor on Production (if needed)
Since both local and production use your Supabase database, running `npm run seed:tutor` once against the production `SUPABASE_URL` creates the tutor account.

---

## Security Summary
- RLS is enabled on all Supabase tables with no public policies; only the Express backend accesses Postgres via `service_role`.
- No public signup: only `seedTutor.js` creates the tutor, and only the tutor can create parent accounts (`role` is hardcoded to `'parent'`).
- Every `/api/tutor/*` route enforces `requireAuth` + `requireRole('tutor')`.
- Every `/api/parent/*` route is read-only and enforces `requireAuth` + `requireRole('parent')` + `eq('parent_id', req.user.id)` (returns `404` on foreign or invalid IDs).
- Login and demo booking are rate-limited and validated with strict Zod schemas.
