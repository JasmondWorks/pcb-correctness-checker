import { z } from "zod";
import { tenantEntitySchema } from "@/types/api";
import {
  logicLevelSchema,
  quantitySchema,
  toleranceSchema,
  unitSchema,
} from "@/types/measurement";

export const verdictSchema = z.enum(["pass", "fail", "pending"]);
export type Verdict = z.infer<typeof verdictSchema>;

/**
 * One measured test point in one run. Raw samples are kept, not just the
 * verdict, so a past run can be reopened exactly as it was.
 */
export const readingSchema = z.object({
  id: z.string(),
  testPointId: z.string(),
  /** TP1, TP2, ... — shown first everywhere. */
  tpId: z.string(),
  sequence: z.number(),
  name: z.string(),
  net: z.string(),
  side: z.enum(["top", "bottom"]),
  xPct: z.number(),
  yPct: z.number(),
  quantity: quantitySchema,
  unit: unitSchema,
  expectedValue: z.number().nullable(),
  expectedLogic: logicLevelSchema.nullable(),
  tolerance: toleranceSchema,
  measuredValue: z.number().nullable(),
  measuredLogic: logicLevelSchema.nullable(),
  /** Measured minus expected, in the point's own unit. */
  deviation: z.number().nullable(),
  deviationPct: z.number().nullable(),
  verdict: verdictSchema,
  rawSamples: z.array(z.number()),
  sampledAt: z.string().nullable(),
});
export type Reading = z.infer<typeof readingSchema>;

export const testRunStatusSchema = z.enum([
  "running",
  "passed",
  "failed",
  "aborted",
]);
export type TestRunStatus = z.infer<typeof testRunStatusSchema>;

export const TEST_RUN_STATUS_LABELS: Record<TestRunStatus, string> = {
  running: "Running",
  passed: "Passed",
  failed: "Failed",
  aborted: "Aborted",
};

/** The traceability record. Everything needed to reopen the run is in here. */
export const testRunSchema = tenantEntitySchema.extend({
  runCode: z.string(),
  boardId: z.string(),
  boardSerial: z.string(),
  boardModelId: z.string(),
  benchmarkProfileId: z.string(),
  benchmarkVersion: z.number(),
  fixtureId: z.string(),
  fixtureCode: z.string(),
  operatorUserId: z.string(),
  assemblerUserId: z.string(),
  status: testRunStatusSchema,
  startedAt: z.string(),
  completedAt: z.string().nullable(),
  durationMs: z.number().nullable(),
  firmwareVersion: z.string(),
  ambientTempC: z.number(),
  notes: z.string().nullable(),
  summary: z.object({
    total: z.number(),
    passed: z.number(),
    failed: z.number(),
    pending: z.number(),
  }),
  readings: z.array(readingSchema),
});
export type TestRun = z.infer<typeof testRunSchema>;

/** `TP7 · 3V3 rail · measured 2.91 V · expected 3.30 V` */
export function failedPointIds(run: TestRun) {
  return run.readings
    .filter((r) => r.verdict === "fail")
    .sort((a, b) => a.sequence - b.sequence)
    .map((r) => r.tpId);
}
