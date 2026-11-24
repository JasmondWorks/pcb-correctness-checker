# PCB Correctness Checker

Correctness checking with full traceability for assembled PCBs: issue serials →
reconcile what arrives → record assembly → test on a bed-of-nails fixture →
keep the run forever.

```
client/     Next.js 16 (App Router) + TypeScript + Tailwind v4 — built, runs on mock data
server/     Express + Prisma + PostgreSQL + fixture WebSocket ingest — not built yet
firmware/   ESP32 fixture firmware — not built yet
```

## Running it

```bash
npm install
npm run dev          # client on http://localhost:3000
npm run typecheck
npm run lint
npm run build
```

Routes worth opening:

| URL | What it is |
|---|---|
| `/` | Landing page |
| `/app/northforge` | Overview for the demo organization |
| `/app/northforge/test-runs` | Every run; open one for the board view, raw readings and trace record |
| `/app/northforge/board-models/bm_sense_hub_a` | A versioned benchmark, TP1–TP12 |
| `/app/northforge/receiving` | Goods-in reconciliation |
| `/app/helio-instruments` | The second tenant, to prove the data is scoped |
| `/m/sense-hub-a` | The public page behind the enclosure QR code |

## Mock data

Everything comes from `client/src/mocks/mock-data.ts`: 2 organizations, 6 users,
3 board models, 2 published benchmarks of 12 test points each, 3 serial batches,
40 boards, 4 fixtures and 25 test runs with full raw readings across voltage,
current, resistance, frequency and logic points.

Only `client/src/services/*` reads it. Each service checks `USE_MOCKS` and falls
through to `api.*`, so pointing the app at the real server is an edit inside the
service files — schemas, hooks, views and components do not change.

See `CLAUDE.md` for the architecture rules this repo follows.
