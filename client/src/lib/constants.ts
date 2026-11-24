/**
 * Flip to `false` once `server/` exposes the real API. Services are the only
 * place that reads this, so nothing else in the app has to change.
 */
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

/** Simulated network latency for mock services, in milliseconds. */
export const MOCK_LATENCY_MS = 120;

export const APP_NAME = "Probepoint";
export const APP_TAGLINE = "Test every board. Prove every board.";

/** Org used until real auth lands. See `jasmond-auth` for the real flow. */
export const DEFAULT_ORG_SLUG = "northforge";
