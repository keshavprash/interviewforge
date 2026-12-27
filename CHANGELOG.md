# Changelog

## 1.0.0 — 2026-06-30

### Added

- Configurable interview catalog and ten initial preparation categories
- Admin-managed categories, exams, roles, companies, and linked question banks
- Editable profile, password settings, persisted notifications, landing page, analytics, and reports
- Protected local resume retrieval and resilient Cloudinary/Judge0/OpenAI fallbacks
- Playwright candidate journey, security smoke tests, deterministic unit/static checks
- Docker images, local Compose stack, and Mongo-backed CI browser testing

### Changed

- Socket.IO rooms now authenticate with verified JWT cookies
- OAuth no longer transports JWTs in URLs; frontend no longer stores JWTs
- Dashboard/history queries return bounded summary projections
- Native SVG charts replace heavyweight chart and animation packages
- Production cookie, proxy, CORS, CSRF-origin, rate-limit, and secret validation were hardened

### Fixed

- Hidden coding-test leakage
- Optional provider runtime crashes and unbounded Judge0 requests
- Missing mobile navigation, form states, routes, admin controls, and empty/error states
- Resume filesystem-path leakage, API/environment mismatches, duplicate answers, and interview timer enforcement
