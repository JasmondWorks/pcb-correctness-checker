import { z } from "zod";
import { tenantEntitySchema } from "@/types/api";

export const boardModelStatusSchema = z.enum(["active", "pilot", "retired"]);
export type BoardModelStatus = z.infer<typeof boardModelStatusSchema>;

export const boardModelSchema = tenantEntitySchema.extend({
  slug: z.string(),
  name: z.string(),
  /** Internal short code, printed on the board. */
  code: z.string(),
  revision: z.string(),
  description: z.string(),
  status: boardModelStatusSchema,
  layerCount: z.number(),
  widthMm: z.number(),
  heightMm: z.number(),
  /** 2D board view images. Null means the view draws a placeholder outline. */
  topImageUrl: z.string().nullable(),
  bottomImageUrl: z.string().nullable(),
  designTool: z.enum(["kicad", "altium"]),
  fabricator: z.string(),
  /**
   * Safe-for-customers content. The enclosure QR encodes the public model URL
   * only, and this is everything that page is allowed to show.
   */
  publicSpec: z.object({
    headline: z.string(),
    summary: z.string(),
    highlights: z.array(z.string()),
    specs: z.array(z.object({ label: z.string(), value: z.string() })),
    datasheetUrl: z.string().nullable(),
  }),
});
export type BoardModel = z.infer<typeof boardModelSchema>;
