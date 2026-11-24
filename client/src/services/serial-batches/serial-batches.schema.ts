import { z } from "zod";
import { tenantEntitySchema } from "@/types/api";

export const serialBatchStatusSchema = z.enum([
  "issued",
  "sent_to_fabricator",
  "partially_received",
  "received",
  "closed",
]);
export type SerialBatchStatus = z.infer<typeof serialBatchStatusSchema>;

export const SERIAL_BATCH_STATUS_LABELS: Record<SerialBatchStatus, string> = {
  issued: "Serials issued",
  sent_to_fabricator: "Sent to fabricator",
  partially_received: "Partially received",
  received: "Received",
  closed: "Closed",
};

/**
 * One CSV of serials issued to a fabricator. The fabricator laser marks or
 * prints each serial on its board; receiving reconciles the scans against this.
 */
export const serialBatchSchema = tenantEntitySchema.extend({
  batchCode: z.string(),
  boardModelId: z.string(),
  serialPrefix: z.string(),
  quantity: z.number(),
  status: serialBatchStatusSchema,
  fabricator: z.string(),
  poNumber: z.string(),
  csvFileName: z.string(),
  markingMethod: z.enum(["laser_qr", "printed_qr", "printed_barcode"]),
  issuedAt: z.string(),
  issuedByUserId: z.string(),
  receivedAt: z.string().nullable(),
  reconciliation: z.object({
    expected: z.number(),
    scanned: z.number(),
    matched: z.number(),
    missing: z.number(),
    duplicate: z.number(),
    unexpected: z.number(),
  }),
});
export type SerialBatch = z.infer<typeof serialBatchSchema>;

export const MARKING_METHOD_LABELS = {
  laser_qr: "Laser-marked QR",
  printed_qr: "Printed QR",
  printed_barcode: "Printed barcode",
} as const;
