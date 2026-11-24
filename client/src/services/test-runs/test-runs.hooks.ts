"use client";

import { useQuery } from "@tanstack/react-query";
import type { TenantScope } from "@/types/api";
import { testRunService } from "./test-runs.service";

export const testRunKeys = {
  all: ["test-runs"] as const,
  lists: (organizationId: string, filters?: Record<string, unknown>) =>
    [...testRunKeys.all, "list", organizationId, filters ?? {}] as const,
  detail: (organizationId: string, id: string) =>
    [...testRunKeys.all, "detail", organizationId, id] as const,
};

export function useTestRuns(
  scope: TenantScope,
  filters?: { boardSerial?: string; boardModelId?: string; fixtureId?: string },
) {
  const query = useQuery({
    queryKey: testRunKeys.lists(scope.organizationId, filters),
    queryFn: () => testRunService.fetchTestRuns(scope, filters),
    enabled: !!scope.organizationId,
  });
  return {
    testRuns: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export function useTestRun(scope: TenantScope, id: string) {
  const query = useQuery({
    queryKey: testRunKeys.detail(scope.organizationId, id),
    queryFn: () => testRunService.fetchTestRun(scope, id),
    enabled: !!scope.organizationId && !!id,
  });
  return {
    testRun: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
