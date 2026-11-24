import { z } from "zod";
import { tenantEntitySchema } from "@/types/api";
import {
  logicLevelSchema,
  quantitySchema,
  toleranceSchema,
  unitSchema,
} from "@/types/measurement";

/**
 * A test point on a board model.
 *
 * `tpId` is the short, sequential, human-readable ID (TP1, TP2, ...) that is
 * also silkscreened next to the physical pad, so anyone can find the point on
 * the real board. It is unique within a board model and is never reused or
 * renumbered once a benchmark version is published.
 */
export const testPointSchema = z.object({
  id: z.string(),
  tpId: z.string(),
  sequence: z.number(),
  name: z.string(),
  side: z.enum(["top", "bottom"]),
  /** Position on the board image, as a percentage of width/height. */
  xPct: z.number(),
  yPct: z.number(),
  quantity: quantitySchema,
  unit: unitSchema,
  /** Null for logic points, which use `expectedLogic` instead. */
  expectedValue: z.number().nullable(),
  expectedLogic: logicLevelSchema.nullable(),
  tolerance: toleranceSchema,
  net: z.string(),
  notes: z.string().nullable(),
});
export type TestPoint = z.infer<typeof testPointSchema>;

export const benchmarkStatusSchema = z.enum([
  "draft",
  "published",
  "archived",
]);
export type BenchmarkStatus = z.infer<typeof benchmarkStatusSchema>;

export const benchmarkProfileSchema = tenantEntitySchema.extend({
  boardModelId: z.string(),
  version: z.number(),
  status: benchmarkStatusSchema,
  notes: z.string(),
  publishedAt: z.string().nullable(),
  publishedByUserId: z.string().nullable(),
  testPoints: z.array(testPointSchema),
});
export type BenchmarkProfile = z.infer<typeof benchmarkProfileSchema>;

/** `v3` — the string that appears on every run record. */
export function versionLabel(version: number) {
  return `v${version}`;
}

/** Sort by the numeric part of the ID so TP2 comes before TP10. */
export function byTestPointId(a: TestPoint, b: TestPoint) {
  return a.sequence - b.sequence;
}
