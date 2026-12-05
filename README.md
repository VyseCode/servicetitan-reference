# ServiceTitan Reference

A polished, local-only field service operations reference built with Next.js App Router, React, TypeScript, Tailwind CSS, Mongoose, and Zod. It uses fictional customer and technician records and is not affiliated with or connected to ServiceTitan.

## Run locally

Requirements: Node.js 20.9+ and a local MongoDB server.

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

Open [http://127.0.0.1:4053](http://127.0.0.1:4053). The default database is `servicetitan_ref` on `127.0.0.1:27017`. The seed uses stable keys and safe upserts; rerunning it updates the bundled fixture records without clearing collections or removing locally created records.

For production-mode local verification:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run start
```

The start script binds to `127.0.0.1:4053`. Set `MONGODB_URI` in `.env.local` to override the local default. `.env.example` contains only the local development URI.

For browser route and workflow smoke checks, start Chrome with its local debugging endpoint and run the checked-in CDP script:

```bash
google-chrome --headless --no-sandbox --disable-gpu --disable-dev-shm-usage \
  --remote-debugging-port=9333 --user-data-dir=/tmp/servicetitan-smoke about:blank &
npm run start
npm run browser-smoke
```

The browser smoke visits each application route, creates a temporary job through the UI, checks dispatch/status, estimate, inventory, and agreement workflows, then removes only its own records and re-upserts the fixtures.

## Included workflows

- Operations dashboard with today’s dispatch summary, technician availability, activity timeline, and operational metrics.
- Technician dispatch board with per-tech job lanes, reassignment, and simulated scheduled → dispatched → in-progress → completed transitions.
- Job register with search and status filters, plus validated creation of fictional service calls.
- Technician roster with utilization, skills, status, and a daily schedule view.
- Customer/property directory with residential and commercial demo records.
- Estimate register with line-item details and simulated send, approve, and decline actions.
- Invoice register with due dates and reference metadata; payment state is descriptive demo data only.
- Service agreement portfolio with visits, benefits, renewal dates, and a local-only renewal simulation.
- Inventory register with reorder indicators and validated stock adjustments.
- MongoDB-backed activity timeline for demo workflow changes.

## Structure

- `src/models/` — Mongoose models, one per record type.
- `src/lib/db.ts` — cached MongoDB connection.
- `src/lib/schemas.ts` — Zod request validation.
- `src/lib/services.ts` — operation and transition rules.
- `src/lib/fixtures.ts`, `src/lib/seed.ts` — source-controlled demo data and idempotent upserts.
- `src/app/api/` — thin App Router API handlers.
- `src/app/` and `src/components/` — pages, shell, and reusable UI.

## API surface

- `GET /api/overview`
- `GET|POST /api/jobs`, `PATCH /api/jobs/:jobNumber/status`, `PATCH /api/jobs/:jobNumber/dispatch`
- `GET /api/technicians`, `GET /api/customers?q=…`
- `GET /api/estimates`, `PATCH /api/estimates/:estimateNumber/status`
- `GET /api/invoices`, `GET /api/agreements`, `PATCH /api/agreements/:agreementNumber/renew`
- `GET /api/inventory`, `PATCH /api/inventory/:sku/adjust`

## Safety and scope

This is an unauthenticated, single-user local reference, intended to stay bound to loopback. All people, addresses, contact details, job values, invoices, and inventory are fictional. No real PII is included. Dispatch, estimate approvals, agreement renewals, and stock adjustments are local simulations. There are no payments, customer notifications, calls, GPS/location tracking, external integrations, or production ServiceTitan APIs.
