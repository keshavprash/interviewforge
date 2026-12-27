# Deployment

## Required services

- Node.js API container or Node 22 runtime
- MongoDB replica set or managed MongoDB service
- Static client hosting or the included Nginx image
- HTTPS on both client and API origins

## Server environment

Required:

- `NODE_ENV=production`
- `MONGODB_URI`
- `JWT_SECRET` — random, non-placeholder, at least 32 characters
- `CLIENT_URL` — comma-separated HTTPS origins when more than one is trusted

Optional integrations are documented in `server/.env.example`. Configure persistent storage for `/app/uploads` when Cloudinary is not used.

## Client build variables

- `VITE_API_BASE_URL=https://api.example.com/api`
- `VITE_SOCKET_URL=https://api.example.com`

These values are compiled into the Vite bundle and must be supplied during the build.

## Container deployment

Build `server/Dockerfile` and `client/Dockerfile` independently. Terminate TLS at a load balancer or ingress. The API trusts one proxy hop in production, uses secure cross-site cookies, validates cookie-authenticated mutation origins, and requires the exact client origin in `CLIENT_URL`.

## Release checks

```powershell
npm.cmd ci --prefix server
npm.cmd ci --prefix client
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd audit --prefix server --omit=dev --audit-level=high
npm.cmd audit --prefix client --omit=dev --audit-level=high
```

Run smoke and Playwright suites in a staging environment before promoting the release. Verify `/api/health`, `/api-docs`, Socket.IO connectivity, cookie issuance, fallback-upload persistence, and any configured external provider.
