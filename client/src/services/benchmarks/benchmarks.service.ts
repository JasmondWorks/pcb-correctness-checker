import { z } from "zod";
import { api } from "@/lib/api-client";
import { USE_MOCKS } from "@/lib/constants";
import { mockResponse, notFound } from "@/lib/mock-transport";
import { mockBenchmarkProfiles } from "@/mocks/mock-data";
import type { TenantScope } from "@/types/api";
import {
  benchmarkProfileSchema,
  type BenchmarkProfile,
} from "./benchmarks.schema";

export const benchmarkService = {
  fetchBenchmarks: ({
    organizationId,
  }: TenantScope): Promise<BenchmarkProfile[]> =>
    USE_MOCKS
      ? mockResponse(
          mockBenchmarkProfiles.filter(
            (b) => b.organizationId === organizationId,
          ),
        )
      : api.get("/benchmarks", z.array(benchmarkProfileSchema), {
          params: { organizationId },
        }),

  fetchBenchmark: (
    { organizationId }: TenantScope,
    id: string,
  ): Promise<BenchmarkProfile> => {
    if (!USE_MOCKS)
      return api.get(`/benchmarks/${id}`, benchmarkProfileSchema, {
        params: { organizationId },
      });
    const profile = mockBenchmarkProfiles.find(
      (b) => b.id === id && b.organizationId === organizationId,
    );
    return profile ? mockResponse(profile) : notFound(`Benchmark ${id}`);
  },

  /** The version a new run on this model would use. */
  fetchPublishedBenchmarkForModel: (
    { organizationId }: TenantScope,
    boardModelId: string,
  ): Promise<BenchmarkProfile | null> => {
    if (!USE_MOCKS)
      return api.get(
        `/board-models/${boardModelId}/benchmarks/published`,
        benchmarkProfileSchema.nullable(),
        { params: { organizationId } },
      );
    const published = mockBenchmarkProfiles
      .filter(
        (b) =>
          b.organizationId === organizationId &&
          b.boardModelId === boardModelId &&
          b.status === "published",
      )
      .sort((a, b) => b.version - a.version);
    return mockResponse(published[0] ?? null);
  },
};
