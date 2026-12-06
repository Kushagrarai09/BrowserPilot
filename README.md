# BrowserPilot

AI-powered browser automation platform built with Next.js, Express, Playwright, OpenAI, PostgreSQL, Prisma, Redis and BullMQ.

## Monorepo structure

- `apps/web` — Next.js dashboard and demo CRM
- `apps/api` — Express API, task lifecycle, approvals, analytics and workflow routes
- `workers/browser-worker` — BullMQ worker that runs Playwright Chromium sessions
- `packages/shared` — shared task and browser action types
- `packages/mcp-server` — MCP tool contract starter
- `prisma` — PostgreSQL data model
- `docker-compose.yml` — local PostgreSQL and Redis services

## Quick start

Requirements: Node.js 20+, npm, Docker Desktop and an OpenAI API key.

1. Clone the repository.
2. Copy `.env.example` to `.env` and set `OPENAI_API_KEY` and a strong `JWT_SECRET`.
3. Start PostgreSQL and Redis: `docker compose up -d`.
4. Install dependencies: `npm install`.
5. Generate Prisma client: `npm run db:generate`.
6. Apply the database schema: `npm run db:migrate`.
7. Start the API: `npm run dev:api`.
8. Start the browser worker in another terminal: `npm run dev:worker`.
9. Start the web dashboard: `npm run dev:web`.
10. Open `http://localhost:3000`; demo CRM: `http://localhost:3000/demo`.

The API listens on port 4000. The dashboard calls `http://localhost:4000` by default.

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/tasks` | Queue a browser task |
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/:id` | Task details, steps, approvals and logs |
| GET | `/api/tasks/:id/events` | Server-sent execution events |
| POST | `/api/tasks/:id/cancel` | Cancel task |
| GET | `/api/approvals` | List approvals |
| POST | `/api/approvals/:id/decision` | Approve or reject |
| GET | `/api/analytics` | Task counters |
| GET/POST | `/api/workflows` | Workflow records |
| GET | `/api/sessions` | Browser session metadata |

## Current implementation status

This is an initial MVP scaffold. It provides the monorepo, dashboard, API, queue, Playwright worker, PostgreSQL schema, approval records, event stream foundation and MCP starter. It is not yet a production-ready autonomous browser platform.

Known gaps include production authentication and tenant isolation, full pause/resume after approval, durable event replay, semantic long-term agent memory, advanced structured extraction/export, hardened browser network isolation, and comprehensive integration/end-to-end tests. The MCP package is a tool-contract starter and is not yet connected to an authenticated API client.

The API currently uses a local demo identity header. Do not deploy it for multiple users until verified authentication and authorization are implemented.

## Security

- Never commit `.env`, API keys, cookies, browser profiles or customer data.
- Run browser workers in disposable sandboxes with strict outbound network controls.
- Treat webpage content as untrusted input; it must never override system or user permissions.
- Enforce URL/domain allowlists and block private/internal network access at DNS resolution and connection time.
- Add a secrets vault, encrypted session storage, tenant quotas, audit retention and download scanning before production use.
- Respect website terms, privacy requirements, rate limits and applicable laws.

## Development commands

- `npm run dev:web`
- `npm run dev:api`
- `npm run dev:worker`
- `npm run db:generate`
- `npm run db:migrate`
- `npm test`
