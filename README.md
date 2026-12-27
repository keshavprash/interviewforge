# AI Interview Preparation Platform (MERN)

## Overview
Portfolio-ready MERN application for **AI resume analysis (ATS)**, **AI mock interviews**, **coding challenges (Judge0)**, dashboards, and admin analytics.

- **Frontend**: React 19 + Vite + Redux Toolkit + Tailwind
- **Backend**: Node + Express + MongoDB + Mongoose + JWT (HTTP-only cookies)

## Repo Safety (GitHub Ready)
- No real secrets are committed.
- Server and client environment variable examples are provided:
  - `server/.env.example`
  - `client/.env.example`

## Quick Start
### 1) Install dependencies
```powershell
npm.cmd install
npm.cmd run install:all
```

### 2) Create env files (do not overwrite secrets)
```powershell
if (!(Test-Path server\.env)) { Copy-Item server\.env.example server\.env }
if (!(Test-Path client\.env)) { Copy-Item client\.env.example client\.env }
```

At minimum, set in `server/.env`:
- `MONGODB_URI`
- `JWT_SECRET`

### 3) Run
```powershell
npm.cmd run dev
```

## Healthcheck
- `GET /api/health`

## Smoke Tests
From repo root:
```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

With the API and MongoDB running, execute the authenticated integration suite:
```powershell
npm.cmd run test:smoke --prefix server
```

## Features implemented
- Auth: register/login/logout, JWT in cookie + Authorization fallback, OAuth-ready.
- Resume: PDF parsing + ATS analysis, Cloudinary upload with local fallback.
- Interview v2: session creation, next question, answer submission, reports/feedback endpoints.
- Coding: Judge0 healthcheck + offline fallback for execution.
- Candidate workspace: dashboard, resumes, interviews, coding, analytics, reports, profile, and settings.
- Authenticated Socket.IO notifications and protected local-file fallback storage.
- Configurable preparation catalog for Engineering, Government Exams, Campus Placements, MBA, Medical, Law, HR, Behavioral, Language Tests, and Competitive Exams.
- Admin-managed categories, exams, roles, companies, and category-linked question banks.

## Security Notes
- JWT cookie is issued as HTTP-only.
- Optional integrations (OpenAI/Cloudinary/Judge0/Google OAuth) are treated as unavailable without crashing the app.
- Production cookies use `Secure` + `SameSite=None`; configure an HTTPS client origin in `CLIENT_URL`.

## API documentation

With the backend running, open `http://localhost:5000/api-docs`.

## Browser tests

With MongoDB, the API, and Vite running:

```powershell
npm.cmd run test:e2e --prefix client
```

## Containers

```powershell
$env:JWT_SECRET = "replace-with-at-least-32-random-characters"
docker compose up --build
```

See [INSTALLATION.md](INSTALLATION.md), [DEPLOYMENT.md](DEPLOYMENT.md), and [API_DOCUMENTATION.md](API_DOCUMENTATION.md).
