import { z } from "zod";
import { baseEntitySchema } from "@/types/api";

/**
 * The tenant root. An Organization owns users, board models, benchmarks,
 * serial batches, boards, fixtures and test runs.
 */
export const organizationSchema = baseEntitySchema.extend({
  slug: z.string(),
  name: z.string(),
  legalName: z.string(),
  country: z.string(),
  initials: z.string(),
  /** Fixtures authenticate with this per-organization device token. */
  deviceTokenLast4: z.string(),
  deviceTokenRotatedAt: z.string(),
});
export type Organization = z.infer<typeof organizationSchema>;
