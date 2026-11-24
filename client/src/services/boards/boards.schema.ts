import { z } from "zod";
import { tenantEntitySchema } from "@/types/api";

export const boardStatusSchema = z.enum([
  "issued",
  "received",
  "assembled",
  "passed",
  "failed",
  "quarantined",
]);
export type BoardStatus = z.infer<typeof boardStatusSchema>;

export const BOARD_STATUS_LABELS: Record<BoardStatus, string> = {
  issued: "Serial issued",
  received: "Received",
  assembled: "Assembled",
  passed: "Passed",
  failed: "Failed",
  quarantined: "Quarantined",
};

/** One physical board, identified by the serial marked on it. */
export const boardSchema = tenantEntitySchema.extend({
  serial: z.string(),
  boardModelId: z.string(),
  serialBatchId: z.string(),
  status: boardStatusSchema,
  receivedAt: z.string().nullable(),
  scannedByUserId: z.string().nullable(),
  assembledAt: z.string().nullable(),
  assembledByUserId: z.string().nullable(),
  lastTestRunId: z.string().nullable(),
  testRunCount: z.number(),
  notes: z.string().nullable(),
});
export type Board = z.infer<typeof boardSchema>;

/** Receiving-scan outcome, reconciled against the issued serial list. */
export const scanOutcomeSchema = z.enum([
  "matched",
  "duplicate",
  "unexpected",
  "missing",
]);
export type ScanOutcome = z.infer<typeof scanOutcomeSchema>;

export const SCAN_OUTCOME_LABELS: Record<ScanOutcome, string> = {
  matched: "Matched",
  duplicate: "Scanned twice",
  unexpected: "Not on the issued list",
  missing: "Issued but never scanned",
};

export const receivingScanSchema = z.object({
  id: z.string(),
  organizationId: z.string(),
  serialBatchId: z.string(),
  serial: z.string(),
  outcome: scanOutcomeSchema,
  scannedAt: z.string().nullable(),
  scannedByUserId: z.string().nullable(),
});
export type ReceivingScan = z.infer<typeof receivingScanSchema>;
