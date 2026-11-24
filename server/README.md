# server

Node.js + **Express** REST API, **Prisma** + **PostgreSQL**, and a small
WebSocket server that fixtures stream readings into. **Not implemented yet** —
the client runs entirely on `client/src/mocks/mock-data.ts`.

## Planned shape

```
src/
  routes/         Express routers, thin: validate, call a service, respond
  services/       business logic (reconciliation, verdicts, benchmark versioning)
  repositories/   Prisma access
  middleware/     auth, tenant resolution, error handler
  ws/             fixture WebSocket ingest
prisma/
  schema.prisma
```

Follow the `nodejs-express-server` and `nodejs-backend-patterns` skills when
this gets built.

## Contracts the client already assumes

Every route is tenant-scoped. The client sends `organizationId` on every call
and expects the server to enforce it from the session rather than trust it:

| Method | Path | Returns |
|---|---|---|
| GET | `/organizations`, `/organizations/:slug` | organization(s) |
| GET | `/users`, `/users/:id` | users in the org |
| GET | `/board-models`, `/board-models/:id` | board models |
| GET | `/board-models/:id/benchmarks/published` | the version a new run would use |
| GET | `/benchmarks`, `/benchmarks/:id` | benchmark profiles with test points |
| GET | `/serial-batches`, `/serial-batches/:id` | issued serial batches |
| GET | `/boards`, `/boards/by-serial/:serial` | boards |
| GET | `/receiving/scans` | receiving reconciliation |
| GET | `/fixtures`, `/fixtures/:id` | fixtures |
| GET | `/test-runs`, `/test-runs/:id` | runs with every raw reading |
| GET | `/public/models/:slug` | **unauthenticated**, customer-safe spec only |

The Zod schemas in `client/src/services/*/*.schema.ts` are the response
contract. Keep the Prisma models and these schemas in step.

## Two rules that are easy to break later

1. **Tenant isolation.** Derive `organizationId` from the authenticated session
   or the fixture's device token, never from the request body.
2. **The public route leaks nothing.** `/public/models/:slug` must select only
   the customer-safe spec columns — no serials, runs, readings or user names.
