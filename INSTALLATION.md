# Installation

## Requirements

- Node.js 22+
- npm 10+
- MongoDB 7 or 8, or Docker Desktop
- Google Chrome for local Playwright tests

## Native setup

```powershell
npm.cmd install
npm.cmd ci --prefix server
npm.cmd ci --prefix client
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Set `MONGODB_URI` and a random `JWT_SECRET` of at least 32 characters in `server/.env`, then run:

```powershell
npm.cmd run dev
```

The client runs at `http://localhost:5174`; the API runs at `http://localhost:5000`.

## Verification

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run test:smoke --prefix server
npm.cmd run test:journey --prefix server
npm.cmd run test:security --prefix server
npm.cmd run test:e2e --prefix client
```

Smoke, journey, and browser tests require the API and MongoDB to be running. OpenAI, Cloudinary, Google OAuth, and Judge0 remain optional.

## Docker setup

```powershell
$env:JWT_SECRET = "replace-with-at-least-32-random-characters"
docker compose up --build
```

Docker volumes retain MongoDB and fallback uploads. The local Compose profile uses development cookie semantics because it serves plain HTTP; production must use HTTPS.
