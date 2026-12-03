# Trekking Adventure Nepal — Production Deployment Guide
**Target Architecture:** Next.js (Render) + FastAPI with `uv` (Render) + Serverless PostgreSQL (Neon)  
**Strategy:** Zero-cost free-tier deployment upgradable to dedicated infrastructure without code changes.

---

## Architecture Overview

```
                                      ┌─────────────────────────────────────────────────┐
                                      │                   Render Cloud                  │
                                      │                                                 │
[Traveler Browser] ──── HTTPS ───────►│  Next.js Frontend (Node.js 20+ Web Service)    │
                                      │  - Static Assets & ISR HTML Cache (1m)          │
                                      │  - Proxies /api/* to backend                    │
                                      └───────────────────────┬─────────────────────────┘
                                                              │
                                                              │ Internal / HTTPS
                                                              ▼
                                      ┌─────────────────────────────────────────────────┐
                                      │  FastAPI Backend (Python 3.12 Web Service)      │
                                      │  - Managed with Astral `uv`                     │
                                      │  - Uvicorn ASGI on $PORT                        │
                                      │  - Alembic migrations auto-applied on startup   │
                                      └───────────────────────┬─────────────────────────┘
                                                              │
                                                              │ SSL (postgresql+asyncpg://)
                                                              ▼
                                      ┌─────────────────────────────────────────────────┐
                                      │  Neon PostgreSQL (Serverless Cloud Database)    │
                                      │  - Compute endpoint with auto-suspend & scaling │
                                      │  - Zero local disk state dependencies           │
                                      └─────────────────────────────────────────────────┘
```

---

## 1. Required Environment Variables Reference

### A. FastAPI Backend (`apps/api`)

| Variable | Description | Recommended Production Value |
| :--- | :--- | :--- |
| `DATABASE_URL` | Neon PostgreSQL async connection string. | `postgresql+asyncpg://<user>:<password>@<ep-pooler-or-direct>.neon.tech/<dbname>?sslmode=require` *(Note: `postgres://` or `postgresql://` is automatically converted to `postgresql+asyncpg://` by application configuration)* |
| `JWT_SECRET` | 64+ char random secret for signing admin JWT tokens. | Generate via `openssl rand -hex 32` |
| `JWT_ALGORITHM` | Algorithm for JWT tokens. | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Admin access token validity window. | `15` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Admin refresh token cookie duration. | `7` |
| `CORS_ORIGINS` | Comma-separated list of allowed frontend origins. | `https://trekkingadventurenepal.com,https://<your-render-frontend>.onrender.com` |
| `ENABLE_BOOKING` | Phase 4 payment gateway isolation toggle. | `false` |
| `WHATSAPP_BUSINESS_NUMBER` | Official agency WhatsApp line. | `+9779815238021` |
| `RESEND_API_KEY` | Resend API key for inquiry email replies. | `re_...` (From resend.com) |
| `RESEND_FROM_EMAIL` | Verified sender email address in Resend. | `Trekking Adventure Nepal <hello@sangamaryal.com.np>` |
| `GEMINI_API_KEY` | Google AI Studio key for human-in-the-loop drafts. | `AIzaSy...` (From aistudio.google.com) |
| `SEED_ADMIN_EMAIL` | Initial agency administrator email. | `admin@trekkingadventurenepal.com` |
| `SEED_ADMIN_PASSWORD` | Strong password for initial admin portal login. | Strong random passphrase (at least 14 chars) |

### B. Next.js Frontend (`apps/web`)

| Variable | Description | Recommended Production Value |
| :--- | :--- | :--- |
| `API_URL` | Backend base URL for server-side fetches & rewrites. | `https://<your-render-backend>.onrender.com` |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for sitemap, robots.txt, and OpenGraph. | `https://trekkingadventurenepal.com` (or Render frontend URL) |
| `NODE_ENV` | Next.js runtime environment. | `production` (Render sets automatically) |

---

## 2. PostgreSQL Setup on Neon (Step-by-Step)

Neon provides serverless PostgreSQL with instant point-in-time recovery and a generous free tier (0.5 GiB storage, free compute).

### Step 2.1: Create Project & Database
1. Go to [https://console.neon.tech](https://console.neon.tech) and sign up / log in.
2. Click **Create Project**.
3. Name your project: `trekking-adventure-nepal`.
4. Choose PostgreSQL version: `16` (or `17`).
5. Select the cloud region closest to your target audience (e.g. `AWS - us-east-2` or `AWS - ap-southeast-1`).
6. Click **Create Project**.

### Step 2.2: Retrieve Connection Strings
Neon displays your database dashboard. Look for the **Connection Details** widget:
1. **Direct Connection (Recommended for initial setup & migrations):**
   - In the dropdown, make sure **Connection pooling** is toggled **OFF**.
   - Copy the string. It looks like:
     ```
     postgresql://neondb_owner:npg_AbCd123@ep-cool-valley-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
     ```
2. **Pooled Connection (For high-concurrency app connection):**
   - Toggle **Connection pooling** **ON**.
   - The host will contain `-pooler` (e.g., `ep-cool-valley-123456-pooler.us-east-2.aws.neon.tech`).
   - *Note: Our application automatically detects `-pooler` in `DATABASE_URL` and safely disables asyncpg statement caching (`statement_cache_size=0`) to avoid PgBouncer statement collision.*

Keep this URL handy for Step 3 and Step 4.

---

## 3. Backend Deployment on Render with `uv` (Step-by-Step)

The backend is built using Astral's `uv` fast package manager without `requirements.txt`.

### Step 3.1: Create Web Service on Render
1. Go to [https://dashboard.render.com](https://dashboard.render.com).
2. Click **New +** $\rightarrow$ **Web Service**.
3. Connect your GitHub repository: `pokhara-trek-platform`.
4. Fill in the service configuration:
   - **Name:** `trekking-adventure-api`
   - **Region:** Same region as your Neon database (e.g. `Oregon (US West)` or `Ohio (US East)`).
   - **Branch:** `main` (or your deployment branch).
   - **Root Directory:** `apps/api`
   - **Runtime:** `Python`
   - **Build Command:**
     ```bash
     pip install uv && uv sync --frozen
     ```
   - **Start Command:**
     ```bash
     uv run alembic upgrade head && uv run python -m app.seed && uv run uvicorn app.main:app --host 0.0.0.0 --port $PORT
     ```
   - **Instance Type:** `Free` (or upgrade to `Starter` $7/mo when ready for 24/7 zero-sleep uptime).

### Step 3.2: Configure Backend Environment Variables
Under the **Environment Variables** section in the Render service settings, add:

```env
PYTHON_VERSION=3.12.0
DATABASE_URL=postgresql+asyncpg://<neon-user>:<neon-password>@<neon-host>/neondb?sslmode=require
JWT_SECRET=<generate-via-openssl-rand-hex-32>
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
CORS_ORIGINS=https://trekking-adventure-web.onrender.com,http://localhost:3000
ENABLE_BOOKING=false
WHATSAPP_BUSINESS_NUMBER=+9779815238021
SEED_ADMIN_EMAIL=admin@trekkingadventurenepal.com
SEED_ADMIN_PASSWORD=<choose-a-strong-admin-password>
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=Trekking Adventure Nepal <hello@sangamaryal.com.np>
GEMINI_API_KEY=AIzaSy...
```

### Step 3.3: Configure Health Check Path
Under **Advanced**:
- **Health Check Path:** `/health`
- Render will poll `GET /health` during deployments to verify the application has booted cleanly before marking the deploy successful.

Click **Create Web Service**.  
Once deployed, copy your backend URL (e.g., `https://trekking-adventure-api.onrender.com`).

---

## 4. Database Migration & Seeding Execution

Migrations and initial data seeding are automatically handled by the start command on deployment:
```bash
uv run alembic upgrade head && uv run python -m app.seed && uv run uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### What Happens Automatically:
1. `alembic upgrade head`: Applies all schema revisions (`admin_user`, `trek_route`, `itineraries`, `permits`, `inquiries`, `bookings`).
2. `python -m app.seed`: Idempotently seeds:
   - Initial administrative user (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).
   - Government permits (ACAP, e-TIMS) with current rates.
   - Trailhead transport options (Jeeps, buses, private cars).
   - 6 signature Annapurna routes (Annapurna Base Camp, Circuit, Mardi Himal, Khopra Danda, Mohare Danda, Poon Hill) complete with day-by-day itineraries and elevation markers.

### Manual / Local Migration Execution (Optional):
If you want to run migrations to Neon from your local development terminal using `uv`:
```bash
cd apps/api
# Set target database URL
export DATABASE_URL="postgresql+asyncpg://<user>:<password>@<neon-host>/neondb?sslmode=require"

# Apply all migrations
uv run alembic upgrade head

# Run seed data
uv run python -m app.seed
```

---

## 5. Frontend Deployment on Render (Step-by-Step)

The frontend is a Next.js 15 App Router application with Server-Side Rendering (SSR), Incremental Static Regeneration (ISR), and Next.js Route Handlers.

### Step 5.1: Create Frontend Web Service
1. Go to [https://dashboard.render.com](https://dashboard.render.com).
2. Click **New +** $\rightarrow$ **Web Service**.
3. Select the same repository: `pokhara-trek-platform`.
4. Fill in the service configuration:
   - **Name:** `trekking-adventure-web`
   - **Region:** Same region as your backend (e.g. `Oregon (US West)`).
   - **Branch:** `main`
   - **Root Directory:** `apps/web`
   - **Runtime:** `Node`
   - **Build Command:**
     ```bash
     npm install && npm run build
     ```
   - **Start Command:**
     ```bash
     npm run start
     ```
   - **Instance Type:** `Free` (or `Starter`).

### Step 5.2: Configure Frontend Environment Variables
In the **Environment Variables** section:

```env
NODE_VERSION=20.18.0
API_URL=https://trekking-adventure-api.onrender.com
NEXT_PUBLIC_SITE_URL=https://trekking-adventure-web.onrender.com
```
*(Replace `https://trekking-adventure-api.onrender.com` with the actual backend service URL generated in Step 3).*

### Step 5.3: Set Health Check Path
Under **Advanced**:
- **Health Check Path:** `/api/health` (Next.js automatically proxies this to the backend's `/health` endpoint).

Click **Create Web Service**.

### Step 5.4: Update Backend CORS
Return to your backend service `trekking-adventure-api` $\rightarrow$ **Environment** $\rightarrow$ update:
```env
CORS_ORIGINS=https://trekking-adventure-web.onrender.com,https://trekkingadventurenepal.com
```
Save changes (Render will automatically re-deploy the backend with the new allowed origin).

---

## 6. One-Click Blueprint Deployment (`render.yaml`)

As an alternative to manual service creation, this repository includes a root-level [render.yaml](file:///c:/Users/tgodw/Documents/pokhara-trek-platform/render.yaml) Infrastructure-as-Code blueprint.

### How to use Render Blueprints:
1. In Render Dashboard, click **Blueprints** $\rightarrow$ **New Blueprint Instance**.
2. Connect `pokhara-trek-platform`.
3. Render reads `render.yaml` and provisions both `trekking-adventure-api` and `trekking-adventure-web` simultaneously.
4. Input the required secret values prompted by the dashboard (`DATABASE_URL`, `RESEND_API_KEY`, `GEMINI_API_KEY`, etc.).
5. Click **Apply**.

---

## 7. DNS & Custom Domain Configuration

To connect your custom domain (e.g. `trekkingadventurenepal.com`):

### 7.1: Frontend Domain Setup
1. In Render Dashboard, open `trekking-adventure-web` $\rightarrow$ **Settings** $\rightarrow$ **Custom Domains**.
2. Add both:
   - `trekkingadventurenepal.com` (Apex)
   - `www.trekkingadventurenepal.com` (Subdomain)

### 7.2: DNS Records at your Registrar (Cloudflare, Namecheap, GoDaddy):

| Type | Name / Host | Target / Value | TTL | Proxy / Notes |
| :--- | :--- | :--- | :--- | :--- |
| **ANAME / ALIAS / A** | `@` | Render's provided IP or `apex-loadbalancer.onrender.com` | Auto | DNS-only (or Cloudflare proxied) |
| **CNAME** | `www` | `trekking-adventure-web.onrender.com` | Auto | Points `www` to Render frontend |

### 7.3: Backend Subdomain Setup (Optional but recommended)
1. In Render Dashboard, open `trekking-adventure-api` $\rightarrow$ **Settings** $\rightarrow$ **Custom Domains**.
2. Add `api.trekkingadventurenepal.com`.
3. In DNS, add:

| Type | Name / Host | Target / Value | TTL |
| :--- | :--- | :--- | :--- |
| **CNAME** | `api` | `trekking-adventure-api.onrender.com` | Auto |

4. Update frontend `API_URL`:
   ```env
   API_URL=https://api.trekkingadventurenepal.com
   ```
5. Update backend `CORS_ORIGINS`:
   ```env
   CORS_ORIGINS=https://trekkingadventurenepal.com,https://www.trekkingadventurenepal.com
   ```

*Render automatically provisions and auto-renews free Let's Encrypt SSL certificates for all verified domains.*

---

## 8. Free-Tier Considerations & Cold-Start Mitigation

When running on the free tiers of Render and Neon:

| Service | Free-Tier Behavior | Impact on First Visit | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Render Web Services** | Spins down into sleep mode after 15 minutes of zero traffic. | Initial wake-up takes ~30–50 seconds. | 1. Next.js ISR caches public routes so visitors see static HTML immediately.<br>2. Set up a free external ping monitor (e.g. [UptimeRobot.com](https://uptimerobot.com) or [cron-job.org](https://cron-job.org)) to ping `https://<backend>.onrender.com/health` every 10 minutes to prevent sleeping.<br>3. When ready, upgrade to Render Starter ($7/mo) for zero spin-down. |
| **Neon PostgreSQL** | Inactive compute endpoints auto-suspend after 5 minutes of no queries. | Initial reconnection takes ~500ms. | Negligible impact. The connection wakes up automatically upon the first query. |

---

## 9. Production Verification & Testing Checklist

After deployment finishes, run through this verification checklist:

- [ ] **Backend Health Check:** Visit `https://<backend>.onrender.com/health` $\rightarrow$ Returns `{"status": "ok"}`.
- [ ] **Interactive API Docs:** Visit `https://<backend>.onrender.com/docs` $\rightarrow$ Swagger UI loads with all routes.
- [ ] **Public Route Catalog:** Visit `https://<frontend>/routes` $\rightarrow$ All 6 Annapurna routes render with images, pricing, and duration.
- [ ] **Route Detail Page:** Visit `https://<frontend>/routes/annapurna-base-camp` $\rightarrow$ Itinerary timeline, pricing tiers, and permit tables render properly.
- [ ] **Direct WhatsApp Contact:** Click the floating green WhatsApp button in bottom-right $\rightarrow$ Opens `https://wa.me/9779815238021` with pre-filled message.
- [ ] **Inquiry Form Submission:**
  1. Go to `https://<frontend>/inquire`.
  2. Pick departure and return dates using the date picker.
  3. Submit a test inquiry $\rightarrow$ Confirmed reference ID appears on screen.
- [ ] **Admin Portal Authentication:**
  1. Visit `https://<frontend>/admin/login`.
  2. Log in with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.
  3. Confirm redirect to `/admin` dashboard.
- [ ] **Admin Reply & Drafting:**
  1. Open the test inquiry submitted above.
  2. Test **Generate AI Draft** (verifies Gemini API key integration).
  3. Test **Write Manual Reply** (verifies manual staff draft composer).
  4. Test **Approve Draft (HITL Gate)** $\rightarrow$ Confirms status transition.
  5. Test **Send Approved Reply** $\rightarrow$ Delivers via Resend email / logs direct WhatsApp link.
- [ ] **SEO Verification:**
  - View Page Source on homepage $\rightarrow$ Verify JSON-LD `TravelAgency` schema is present.
  - Visit `https://<frontend>/sitemap.xml` $\rightarrow$ Valid XML sitemap with all routes.
  - Visit `https://<frontend>/robots.txt` $\rightarrow$ Admin routes disallowed, sitemap linked.

---

## 10. Common Deployment Errors & Troubleshooting

### Issue 1: `ModuleNotFoundError: No module named 'psycopg2'`
- **Cause:** `DATABASE_URL` starts with `postgres://` or `postgresql://` instead of `postgresql+asyncpg://`.
- **Solution:** Our application auto-converts this in `apps/api/app/core/config.py`. However, ensure you haven't overridden the connection string with an invalid driver name. Ensure `DATABASE_URL` format is `postgresql+asyncpg://...`.

### Issue 2: `DuplicatePreparedStatementError: prepared statement "__asyncpg_stmt_1__" already exists`
- **Cause:** Using Neon's connection pooler (`-pooler.neon.tech`) without disabling asyncpg statement caching.
- **Solution:** Our `database.py` automatically sets `statement_cache_size = 0` when `-pooler` is detected in the URL. If using a custom pooler, verify `statement_cache_size=0` is present.

### Issue 3: `ECONNREFUSED` or timeout during frontend `npm run build`
- **Cause:** Next.js build is attempting to pre-render routes before the backend is deployed.
- **Solution:** All API fetchers in `apps/web/lib/api.ts` have graceful offline try/catch fallbacks. Ensure `API_URL` is set to your live Render backend URL in the Render frontend service environment variables.

### Issue 4: CORS Errors on Admin Login / API Calls
- **Symptom:** Browser console logs `Access to fetch at ... from origin ... has been blocked by CORS policy`.
- **Solution:** Add your exact frontend URL (including `https://` and without trailing slash) to `CORS_ORIGINS` in your backend Render service settings (e.g. `https://trekking-adventure-web.onrender.com,https://trekkingadventurenepal.com`).

### Issue 5: Admin Login Redirect Loop
- **Symptom:** Logging in redirects back to `/admin/login`.
- **Cause:** Session cookie `admin_session` requires HTTPS in production.
- **Solution:** Make sure you are accessing the frontend over `https://` (not `http://`). Render automatically provides HTTPS.
