# API Documentation

Base URL: `/api`. Interactive OpenAPI documentation is available at `/api-docs`.

Authentication uses the HTTP-only `token` cookie. Bearer JWT remains supported for backward-compatible API clients.

## Public endpoints

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password/:token`
- `GET /auth/providers`
- `GET /auth/google` and `/auth/google/callback` when configured
- `GET /catalog?kind=category|exam|role|company&parent=:id`
- `GET /coding/challenges`
- `GET /coding/challenges/:slug`
- `GET /coding/leaderboard`
- `POST /coding/healthcheck`

## Authenticated endpoints

- `GET /auth/me`
- `GET|PATCH /users/profile`
- `PATCH /users/password`
- `POST|GET /resumes`
- `GET /resumes/:id`
- `GET /resumes/:id/file`
- `POST|GET /interviews` — backward-compatible V1
- `POST /interviews/:id/submit`
- `POST /interviews/:id/recording`
- `POST|GET /interviews/v2`
- `GET /interviews/v2/analytics`
- `GET /interviews/v2/:id/session`
- `GET /interviews/v2/:id/next`
- `POST /interviews/v2/:id/answer`
- `PATCH /interviews/v2/:id/transcript`
- `POST /interviews/v2/:id/end`
- `GET /interviews/v2/:id/report`
- `GET /interviews/v2/:id/feedback`
- `POST /coding/challenges/:id/submit`
- `GET /dashboard`
- `GET /notifications`
- `PATCH /notifications/read-all`
- `PATCH /notifications/:id/read`

`POST /interviews/v2` accepts legacy fields plus `categoryId` and `contextIds`. Catalog context is persisted with the session and category-linked question-bank entries are preferred before AI or built-in fallback questions.

## Administrator endpoints

All `/admin` endpoints require an authenticated user with role `admin`.

- `GET /admin/analytics`
- `GET /admin/users`
- `PATCH /admin/users/:id/role`
- `GET|POST /admin/questions`
- `POST /admin/challenges`
- `GET|POST /admin/catalog`
- `PATCH /admin/catalog/:id`

Errors use `{ "message": string }` with appropriate HTTP status codes. Validation errors are `400`, authentication failures `401`, authorization failures `403`, missing resources `404`, conflicts `409`, oversized uploads `413`, and unexpected failures `500`.
