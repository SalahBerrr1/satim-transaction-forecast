# SATIM Transaction Forecast

**DevFest Algiers 2026 · Challenge 04 (FinTech track)**: an intelligent platform that forecasts electronic-payment volumes and flags expected peaks.

## The problem

Payment management is reactive today: banks find out about volume peaks when they happen. The goal is to **anticipate** them.

## The solution

- **Hybrid ML forecasting** at +1 h, +24 h and +7 days, with an uncertainty range.
- **Event calendar** with event declaration and validation by bank and central administrators.
- **Configurable alerts**, worded as *"expected volume peak"*.
- **AI copilot.**

## Repository map

```
├── apps/
│   └── web/                  ← Next.js web application (dashboard, calendar, alerts, roles, AI copilot)
├── services/
│   └── forecast-api/         ← FastAPI forecasting engine, feature/explainability libs, saved LightGBM models
├── database/                 ← PostgreSQL migrations, seed, RLS policies
├── data/                     ← shared raw CSV datasets (used by database/ and services/forecast-api/)
├── docker-compose.yml        ← PostgreSQL 16 + migrations/seed + live forecasting API
└── .env.example              ← environment template for Docker/DB
```

## Architecture

| Layer | Technology | Folder |
|---|---|---|
| Frontend and API gateway | Next.js (App Router), Tailwind CSS, shadcn/ui, Recharts | `apps/web/` |
| AI extraction and copilot | AI Grid / Gemini | `apps/web/` |
| Forecasting service & ML | Python, FastAPI, LightGBM, conformal prediction, TreeSHAP | `services/forecast-api/` |
| Database and auth | Local PostgreSQL 16 (Docker): Row Level Security, audit trigger; server-side sessions | `database/` |
| Shared dataset | Raw historical transactions, events, and bank CSVs | `data/raw/` |

## How to run locally

Prerequisites: **Docker Desktop** (running) and **Node.js 20+**.

### First-time setup (skip if `.env` and `apps/web/.env.local` already exist)

1. Copy `.env.example` to `.env` at the project root and fill in the database passwords, demo passwords, and `SERVICE_TOKEN`.
2. Copy `apps/web/.env.example` to `apps/web/.env.local` and fill in:
   - `DATABASE_URL=postgres://satim_app:<APP_DB_PASSWORD>@localhost:5433/satim`
   - `SESSION_SECRET=<random string of 32+ characters>` (generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `FORECAST_API_URL=http://localhost:8010`
   - `SERVICE_TOKEN=<same SERVICE_TOKEN as in root .env>`
3. Install frontend dependencies once:
   ```powershell
   cd apps/web
   npm install
   ```

### Start the platform (PostgreSQL + Forecast API + Web App)

Open a terminal at the project root:

```powershell
# 1. Start PostgreSQL 16 + migrations/seed + Live Forecasting API (Docker)
docker compose up -d

# 2. Wait ~10 seconds for LightGBM models to load, then optionally verify health:
Invoke-RestMethod http://127.0.0.1:8010/health

# 3. Start the Next.js web application
cd apps/web
npm run dev
```

Open **http://localhost:3000** in your browser.

*(Use `docker compose up -d --build` if you modify files in `services/forecast-api/`, or `docker compose up -d --force-recreate` after moving/renaming the project folder.)*

### Stop the platform

1. Press `Ctrl+C` in the terminal running `npm run dev`.
2. From the project root, stop and remove the Docker containers (database volume data is preserved):
   ```powershell
   docker compose down
   ```

### Demo logins

| Role | Bank | Email | Default Password |
|---|---|---|---|
| Central Admin | Network | `supervision.centrale@switch-dz.org` | `Central2026!` |
| Bank Admin | `BNK_01` | `monetique.admin@bnk01.dz` | `BankAdmin2026!` |
| Bank User | `BNK_01` | `switch.ops@bnk01.dz` | `BankUser2026!` |
| Bank Admin | `BNK_02` | `paiements.admin@bnk02.dz` | `BankAdmin2026!` |
| Bank User | `BNK_02` | `ebanking.ops@bnk02.dz` | `BankUser2026!` |

**Repository:** https://github.com/SalahBerrr1/Satim-forecast-volume

## Team members

- BERREDJEM Salah Eddine
- TATA Mohamed Saber
- GUENCHI Samir
- CHABLA Inas
