# Trekking Adventure Nepal

Full-stack web platform and operations portal for **Trekking Adventure Nepal** (Lakeside Pokhara), featuring a Next.js App Router public showcase and a FastAPI administrative backend with Human-In-The-Loop (HITL) inquiry management.

---

## Tech Stack

| Layer | Technology | Directory |
| :--- | :--- | :--- |
| **Frontend** | Next.js `15.5` (App Router), React `19`, TypeScript, Tailwind CSS | `apps/web/` |
| **Backend API** | FastAPI, Python `3.12+`, Uvicorn, Pydantic v2, SlowAPI | `apps/api/` |
| **Database & ORM** | SQLAlchemy `2.0` (async), Alembic (`1.14`), SQLite (`aiosqlite`) / PostgreSQL (`asyncpg`) | `apps/api/` |
| **Package Managers** | `npm` (frontend), Astral `uv` (backend) | — |
| **AI & Messaging** | Google Gemini (`google-genai`), Resend Email (`resend`), Direct WhatsApp (`wa.me`) | `apps/api/app/services/` |
| **Testing** | `pytest` + `pytest-asyncio` (backend), Playwright (E2E) | `apps/api/tests/`, `apps/web/e2e/` |
| **Deployment** | Render (`render.yaml`) + Neon Serverless PostgreSQL | [DEPLOYMENT.md](./DEPLOYMENT.md) |

---

## Features

### Public Website (`apps/web`)
- **Homepage (`/`):** Editorial Himalayan showcase with featured routes, mountain statistics, and agency charter.
- **Expeditions Catalog (`/routes`):** Filterable trekking catalog by difficulty and duration with ISR caching (`revalidate = 60`).
- **Route Dossier (`/routes/[slug]`):** High-altitude itinerary timeline, group pricing tiers, required permits, and JSON-LD `TouristTrip` structured data.
- **Permits & Transit (`/permits`):** Official ACAP / e-TIMS permit fees and Pokhara trailhead transport guide.
- **Inquiry & Planning (`/inquire`):** Interactive route selector, group size controls, dual calendar date picker, and direct inquiry submission.
- **Direct WhatsApp Access:** Floating WhatsApp button (`+977 9815238021`) and direct click-to-chat links across public pages.
- **SEO Configuration:** Dynamic `sitemap.xml`, `robots.txt`, OpenGraph metadata, and `TravelAgency` / `TouristTrip` JSON-LD schemas.

### Staff Admin Portal (`/admin`)
- **Authentication (`/admin/login`):** JWT access tokens paired with HTTP-only `refresh_token` and `admin_session` cookies.
- **Operations Overview (`/admin`):** Dashboard statistics and status summaries.
- **Inquiries Inbox & Detail (`/admin/inquiries`, `/admin/inquiries/[id]`):**
  - Full CRUD for customer inquiries.
  - **AI Draft Assistant:** Generates tailored, PII-minimized responses via Gemini (`friendly` / `formal` tone).
  - **Manual Staff Composer:** Write custom replies directly without AI.
  - **HITL Security Gate:** Drafts require explicit staff approval before email/WhatsApp dispatch.
  - **Direct Client Chat:** One-click WhatsApp conversation launcher for inquiries with phone numbers.
- **Routes Management (`/admin/routes`):** Manage routes, itineraries, pricing tiers, and gallery/hero image URLs.
- **Bookings Isolation (`/admin/bookings`):** Admin-only bookings view; public booking endpoints remain disabled unless `ENABLE_BOOKING=true`.

---

## Project Structure

```text
pokhara-trek-platform/
├── apps/
│   ├── api/                        # FastAPI backend (managed with uv)
│   │   ├── app/
│   │   │   ├── core/               # Config, async DB engine, JWT & rate limiter
│   │   │   ├── middleware/         # Security headers & payload limits
│   │   │   ├── models/             # SQLAlchemy models
│   │   │   ├── routers/            # Public & admin API endpoints (/api/*)
│   │   │   ├── schemas/            # Pydantic request/response schemas
│   │   │   ├── services/           # Business logic, Gemini AI, Resend, WhatsApp
│   │   │   ├── main.py             # FastAPI app entry point & /health
│   │   │   └── seed.py             # Idempotent database seeder
│   │   ├── migrations/             # Alembic async migration scripts
│   │   ├── tests/                  # pytest test suite
│   │   ├── alembic.ini
│   │   ├── pyproject.toml
│   │   └── uv.lock
│   └── web/                        # Next.js 15 frontend (managed with npm)
│       ├── app/                    # App Router pages, loading states, API auth proxies
│       ├── components/             # UI components, Navbar, Footer, InquiryForm, etc.
│       ├── e2e/                    # Playwright end-to-end specs
│       ├── lib/                    # API client, auth context, types, utilities
│       ├── public/images/treks/    # Static Himalayan route photography
│       ├── next.config.ts          # API rewrites & security headers
│       ├── package.json
│       └── package-lock.json
├── .env.example                    # Environment variable template (safe to commit)
├── .gitignore
├── DEPLOYMENT.md                   # Render + Neon production deployment guide
└── render.yaml                     # Render Infrastructure-as-Code blueprint
```

---

## Local Development Setup

### Prerequisites
- **Python 3.12+** and **[uv](https://docs.astral.sh/uv/)**
- **Node.js 20+** and **npm**

### 1. Configure Environment Variables
Copy the template at the repository root and fill in your local values (never commit `.env`):

```bash
cp .env.example .env
```

For local development with SQLite, set in `.env`:
```env
DATABASE_URL=sqlite+aiosqlite:///./dev.db
JWT_SECRET=replace-with-a-long-random-local-secret-at-least-32-chars
API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 2. Start the Backend (`apps/api`)

```bash
cd apps/api
uv sync
uv run alembic upgrade head
uv run python -m app.seed
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API Base: `http://127.0.0.1:8000`
- Health Check: `http://127.0.0.1:8000/health`
- Interactive Docs: `http://127.0.0.1:8000/docs`

### 3. Start the Frontend (`apps/web`)

Open a second terminal:

```bash
cd apps/web
npm install
npm run dev
```

- Frontend URL: `http://localhost:3000`
- Staff Admin Login: `http://localhost:3000/admin/login` (uses `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `.env`)

---

## Running Tests & Checks

### Backend Tests (`pytest`)
```bash
cd apps/api
uv run pytest
```

### Frontend Type Check, Lint & Production Build
```bash
cd apps/web
npx tsc --noEmit
npm run lint
npm run build
```

### End-to-End Tests (Playwright)
Ensure both backend (`127.0.0.1:8000`) and frontend (`localhost:3000`) are running:
```bash
cd apps/web
npx playwright test
```

---

## Production Deployment

This repository is configured for deployment on **Render** (Next.js + FastAPI with `uv`) and **Neon** (Serverless PostgreSQL).

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for full step-by-step instructions covering:
- Neon PostgreSQL setup & SSL/pooler compatibility
- Render Web Service configuration (`apps/api` and `apps/web`) or `render.yaml` Blueprints
- Automated Alembic migrations & seeding
- Custom domain DNS & troubleshooting
