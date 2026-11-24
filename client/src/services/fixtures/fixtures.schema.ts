import { z } from "zod";
import { tenantEntitySchema } from "@/types/api";

export const fixtureStatusSchema = z.enum([
  "online",
  "testing",
  "offline",
  "maintenance",
]);
export type FixtureStatus = z.infer<typeof fixtureStatusSchema>;

export const FIXTURE_STATUS_LABELS: Record<FixtureStatus, string> = {
  online: "Online, idle",
  testing: "Testing a board",
  offline: "Offline",
  maintenance: "Maintenance",
};

/**
 * A bed-of-nails fixture. Spring probes touch the test points; the fixture's
 * own ESP32 measures each point and streams readings to the backend over Wi-Fi.
 * Several fixtures run in parallel.
 */
export const fixtureSchema = tenantEntitySchema.extend({
  fixtureCode: z.string(),
  name: z.string(),
  location: z.string(),
  status: fixtureStatusSchema,
  /** Board models this bed-of-nails physically fits. */
  boardModelIds: z.array(z.string()),
  probeCount: z.number(),
  espSerial: z.string(),
  firmwareVersion: z.string(),
  /** Per-organization device token; only the last 4 characters are ever shown. */
  deviceTokenLast4: z.string(),
  lastSeenAt: z.string(),
  currentBoardSerial: z.string().nullable(),
  runsToday: z.number(),
  probeWearPct: z.number(),
});
export type Fixture = z.infer<typeof fixtureSchema>;
