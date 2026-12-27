# GitHub Upload Checklist

- [x] `.env`, dependencies, builds, uploads, logs, Playwright output, and temporary server files are ignored
- [x] Root, client, and server environment examples contain placeholders only
- [x] Embedded-secret scan passes
- [x] Client and server dependency audits report zero vulnerabilities
- [x] Lint, unit, smoke, security, journey, production build, and Playwright tests pass
- [x] CI installs with `npm ci`, starts MongoDB, and runs browser tests
- [x] README, installation, deployment, API, changelog, and test documentation are present
- [x] Dockerfiles and Compose configuration are present
- [x] Swagger is available at `/api-docs`

Before publishing, initialize Git if needed, review the staged diff, and confirm local `.env` files are not staged.
