import { z } from "zod";

/** Every record the API returns carries these. */
export const baseEntitySchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

/**
 * Multi-tenancy is designed in from day one: every tenant-owned record carries
 * its `organizationId`, so turning on real isolation in the backend is a
 * where-clause rather than a refactor.
 */
export const tenantEntitySchema = baseEntitySchema.extend({
  organizationId: z.string(),
});

export const messageResponseSchema = z.object({ message: z.string() });

export function paginatedResponseSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    data: z.array(dataSchema),
    page: z.number(),
    size: z.number(),
    totalElements: z.number(),
    totalPages: z.number(),
  });
}

export type Paginated<T> = {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

/**
 * Soft validation: warn on drift, still render. A schema mismatch in production
 * should not blank the screen.
 */
export function validate<T>(
  schema: z.ZodType<T>,
  data: unknown,
  context?: string,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.warn(
      `[${context ?? "api"}] Schema drift:`,
      result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    );
    return data as T;
  }
  return result.data;
}

/** Shape every tenant-scoped service call takes as its first argument. */
export type TenantScope = { organizationId: string };
