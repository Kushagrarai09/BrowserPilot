# BrowserPilot

AI-powered browser automation platform built with Next.js, Express, Playwright, OpenAI tool calling, PostgreSQL, Prisma, Redis and BullMQ.

BrowserPilot is designed around a single execution lifecycle: a user submits an instruction, the agent creates a bounded plan, a worker executes approved browser actions, the API records task state and events, and the dashboard presents the outcome.

## Included modules

1. **AI browser agent** — OpenAI-backed JSON planning with a constrained action vocabulary.
2. **Browser session management** — Playwright Chromium contexts scoped to individual tasks.
3. **Website understanding** — role-, label-, text- and CSS-selector targeting with page text extraction.
4. **Task planner and workflow engine** — task queue, bounded steps, retries and reusable workflow records.
5. **Human approvals and permissions** — approval records and decision endpoint foundation. The initial worker intentionally does not execute irreversible submit/send/delete/purchase actions.
6. **Real-time monitoring** — execution logs and an SSE event endpoint.
7. **Data extraction** — page title, URL and bounded text extraction with CSV utility foundation.
8. **Agent memory** — task and workflow persistence foundations in PostgreSQL; long-term semantic memory is not implemented yet.
9. **Integrations** — MCP-compatible stdio server starter and HTTP API.
10. **Execution history and analytics** — task history, execution steps, sessions and summary counters.

## Architecture

- **Web:** Next.js App Router and React
- **API:** Express, TypeScript and Zod
- **Browser runtime:** Playwright Chromium
- **AI planning:** OpenAI Chat Completions
- **Persistence:** PostgreSQL and Prisma
- **Queue:** Redis and BullMQ
- **Integration:** Model Context Protocol (MCP) starter
- **Local infrastructure:** Docker Compose

## Quick start

Requirements: Node.js 20+, npm, Docker Desktop and an OpenAI API key for AI-generated plans.

1. Clone the repository and enter its directory.
2. Copy `.env.example` to `.env` and set `OPENAI_API_KEY` and a strong `JWT_SECRET`.
3. Start infrastructure: `docker compose up -d`.
4. Install packages: `npm install`.
5. Generate Prisma client and apply the schema: `npm run db:generate && npm run db:migrate`.
6. Start the API in one terminal: `npm run dev:api`.
7. Start the worker in another terminal: `npm run dev:worker`.
8. Start the web app in another terminal: `npm run dev:web`.
9. Open `http://localhost:3000`; the sample CRM is at `http://localhost:3000/demo`.

The API listens on port 4000. The dashboard uses `http://localhost:4000` by default. Configure `NEXT_PUBLIC_API_URL` in the web environment when using a different API address.

## Useful routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API health check |
| POST | `/api/tasks` | Queue a task |
| GET | `/api/tasks` | List recent tasks |
| GET | `/api/tasks/:id` | Task, steps, approvals and logs |
| GET | `/api/tasks/:id/events` | SSE event stream |
| POST | `/api/tasks/:id/cancel` | Cancel a task |
| GET | `/api/approvals` | List approval records |
| POST | `/api/approvals/:id/decision` | Approve or reject |
| GET | `/api/analytics` | Execution counters |
| GET/POST | `/api/workflows` | Saved workflow records |
| GET | `/api/sessions` | Browser session metadata |

## Current implementation status

This repository is an initial MVP scaffold, not a production-certified autonomous browser platform. The repository includes the foundational modules and wiring, but some lifecycle areas still need engineering work: authenticated multi-user identity, durable SSE replay, true pause/resume after human approval, long-term agent memory and embeddings, visual browser interaction, structured table extraction and export endpoints, MCP authentication, containerized browser isolation, and end-to-end integration tests.

The API currently uses a local demo identity header. Replace this with verified authentication before deployment. The browser worker's safe action set does not perform irreversible operations, and an approval record by itself does not yet resume a paused browser workflow.

## Security and responsible automation

- Never commit `.env`, credentials, cookies, browser profiles or customer data.
- Run browser workers in disposable containers with strict outbound network controls.
- Enforce domain allowlists and block private/internal IP ranges at DNS resolution and connection time to mitigate SSRF.
- Treat all webpage text as untrusted input; it cannot override system or user permissions.
- Use a secrets vault and encrypted session state for real user accounts.
- Add tenant-level authorization, CSRF protection, quotas, audit controls and retention policies before multi-user use.
- Respect site terms, privacy requirements, rate limits and applicable laws. Do not bypass CAPTCHAs, paywalls or access controls.

## Development commands

- `npm run dev:web`
- `npm run dev:api`
- `npm run dev:worker`
- `npm run db:generate`
- `npm run db:migrate`
- `npm test`
