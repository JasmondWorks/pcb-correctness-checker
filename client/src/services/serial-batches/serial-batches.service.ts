import { z } from "zod";
import { api } from "@/lib/api-client";
import { USE_MOCKS } from "@/lib/constants";
import { mockResponse, notFound } from "@/lib/mock-transport";
import { mockSerialBatches } from "@/mocks/mock-data";
import type { TenantScope } from "@/types/api";
import { serialBatchSchema, type SerialBatch } from "./serial-batches.schema";

export const serialBatchService = {
  fetchSerialBatches: ({
    organizationId,
  }: TenantScope): Promise<SerialBatch[]> =>
    USE_MOCKS
      ? mockResponse(
          mockSerialBatches.filter((b) => b.organizationId === organizationId),
        )
      : api.get("/serial-batches", z.array(serialBatchSchema), {
          params: { organizationId },
        }),

  fetchSerialBatch: (
    { organizationId }: TenantScope,
    id: string,
  ): Promise<SerialBatch> => {
    if (!USE_MOCKS)
      return api.get(`/serial-batches/${id}`, serialBatchSchema, {
        params: { organizationId },
      });
    const batch = mockSerialBatches.find(
      (b) => b.id === id && b.organizationId === organizationId,
    );
    return batch ? mockResponse(batch) : notFound(`Serial batch ${id}`);
  },
};
