import { z } from "zod";
import { api } from "@/lib/api-client";
import { USE_MOCKS } from "@/lib/constants";
import { mockResponse, notFound } from "@/lib/mock-transport";
import { mockTestRuns } from "@/mocks/mock-data";
import type { TenantScope } from "@/types/api";
import { testRunSchema, type TestRun } from "./test-runs.schema";

export const testRunService = {
  fetchTestRuns: (
    { organizationId }: TenantScope,
    filters?: { boardSerial?: string; boardModelId?: string; fixtureId?: string },
  ): Promise<TestRun[]> => {
    if (!USE_MOCKS)
      return api.get("/test-runs", z.array(testRunSchema), {
        params: { organizationId, ...filters },
      });
    const runs = mockTestRuns.filter(
      (r) =>
        r.organizationId === organizationId &&
        (!filters?.boardSerial || r.boardSerial === filters.boardSerial) &&
        (!filters?.boardModelId || r.boardModelId === filters.boardModelId) &&
        (!filters?.fixtureId || r.fixtureId === filters.fixtureId),
    );
    return mockResponse(runs);
  },

  /** Reopens a past run exactly as it was: raw readings and all. */
  fetchTestRun: (
    { organizationId }: TenantScope,
    id: string,
  ): Promise<TestRun> => {
    if (!USE_MOCKS)
      return api.get(`/test-runs/${id}`, testRunSchema, {
        params: { organizationId },
      });
    const run = mockTestRuns.find(
      (r) => r.id === id && r.organizationId === organizationId,
    );
    return run ? mockResponse(run) : notFound(`Test run ${id}`);
  },
};
