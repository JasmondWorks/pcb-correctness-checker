# PCB Correctness Checker

Correctness checker with full traceability for assembled PCBs: serial issuance →
receiving reconciliation → assembly → bed-of-nails test on an ESP32 fixture →
permanent test-run record.

## Monorepo layout

```
client/     Next.js (App Router) + TypeScript + Tailwind v4 — the only thing built today
server/     Node.js + Express REST API, Prisma + PostgreSQL, and a small WebSocket
            server for fixture readings — NOT built yet
firmware/   ESP32 fixture firmware (bed-of-nails probe sampling, Wi-Fi streaming) — NOT built yet
```

Run everything from the repo root (npm workspaces): `npm run dev`, `npm run build`,
`npm run typecheck`, `npm run lint`.

## MANDATORY: Jasmond frontend architecture

All frontend work in `client/` MUST follow the house architecture. These are not
optional and not "when convenient" — read the skill before writing the code:

| Doing this | Load this skill first |
|---|---|
| Any frontend feature, or scaffolding a new area of the app | `/frontend-setup-jasmond` |
| Any component, form field, input, select, modal, table | `/jasmond-components` |
| Any theme, colour, radius, font, token, dark-mode change | `/jasmond-design-tokens` |
| Any API call, service, schema, or data-fetching hook | `/jasmond-api-layer` |
| Login, logout, refresh, session, protected routes | `/jasmond-auth` |

Hard rules that follow from them:

- **No raw `<input>`, `<select>`, `<button>`, `<textarea>` in feature code.** Use
  `components/ui` primitives, or `components/form` typed fields. Raw HTML is for
  layout and typography only (`div`, `p`, `span`, `h1`).
- **No hardcoded colours.** No `bg-[#0B5C36]`, no raw hex, no ad-hoc Tailwind
  palette colours for brand surfaces. Add a token in `client/src/app/globals.css`
  and use its utility (`bg-brand-primary`, `text-brand-muted`).
- **Zod schemas are the single source of truth for types.** Infer with `z.infer`.
  Never hand-write a TypeScript interface for data that crosses the API boundary.
- **Components never call a service or `fetch`/`axios` directly.** They call a
  React Query hook from `services/<domain>/<domain>.hooks.ts`.
- **Hooks return functions, not mutation objects:**
  `return { createBoard: m.mutateAsync, isCreating: m.isPending }`.
- **Pages stay server components.** No `"use client"` in a `page.tsx`; push
  interactivity into `views/` or `components/widgets/`.
- **Naming.** PascalCase components, camelCase props/vars, kebab-case files and
  folders, UPPER_SNAKE_CASE constants.
- Edit `components/ui` primitives in place for brand. Don't fork a primitive
  under a new name to do composition.
- Verify with all three: `npm run typecheck`, `npm run lint`, `npm run build`.

## Domain rules that are easy to get wrong

- **Test point IDs are `TP1`…`TPn`** — short, sequential, human-readable, and
  silkscreened next to the physical pad. Unique per board model, **never reused
  or renumbered** once a benchmark version is published. Every list, table,
  alert and trace record shows the ID **first**:
  `TP7 · 3V3 rail · measured 2.91 V · expected 3.30 V`.
- **There is no 3D model.** The board view is 2D: an uploaded top-view image
  (optional bottom view) with markers positioned by X/Y **percentage**, labelled
  with the test point ID. Green = in tolerance, red = out, neutral = pending.
  No image → draw a placeholder outline. Zoom, pan, top/bottom toggle, and
  two-way highlight between marker and table row.
- **Quantities are not just voltage**: `voltage | current | resistance |
  frequency | logic`, each with its own unit and tolerance. Logic points compare
  against high/low, not a numeric band.
- **Traceability is the product.** A test run stores serial, operator,
  assembler, fixture, timestamp, benchmark **version**, and every *raw reading*
  per test point ID — not just pass/fail. Any past run reopens exactly as it was.
- **Customers see nothing internal.** The enclosure QR encodes the public model
  URL only (`/m/[modelSlug]`). Never expose serials, run history, readings or
  operator names on a public route.

## Multi-tenancy (built in now, enforced later)

Single-tenant in use today, multi-tenant by design:

- An `Organization` owns everything: users, board models, benchmarks, serial
  batches, boards, fixtures, test runs.
- **Every type and every service call carries `organizationId`.** No exceptions —
  this is what makes real tenant isolation in the backend a trivial change later.
- App URLs are `/app/[orgSlug]/...`. Public pages live outside that tree.
- Fixtures authenticate with a **per-organization device token**.

## Mock data

The frontend currently runs entirely on mock data in one module:
`client/src/mocks/mock-data.ts`. Services in `client/src/services/*` are the only
code that touches it, behind `USE_MOCKS` in `client/src/lib/constants.ts`.
When the backend lands, swap the service bodies for `api.*` calls — schemas,
hooks, and every component stay unchanged. Do not import `mock-data` from a
component, page or view.
