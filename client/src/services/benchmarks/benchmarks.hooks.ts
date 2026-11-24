"use client";

import { useQuery } from "@tanstack/react-query";
import type { TenantScope } from "@/types/api";
import { benchmarkService } from "./benchmarks.service";

export const benchmarkKeys = {
  all: ["benchmarks"] as const,
  lists: (organizationId: string) =>
    [...benchmarkKeys.all, "list", organizationId] as const,
  detail: (organizationId: string, id: string) =>
    [...benchmarkKeys.all, "detail", organizationId, id] as const,
  publishedForModel: (organizationId: string, boardModelId: string) =>
    [...benchmarkKeys.all, "published", organizationId, boardModelId] as const,
};

export function useBenchmarks(scope: TenantScope) {
  const query = useQuery({
    queryKey: benchmarkKeys.lists(scope.organizationId),
    queryFn: () => benchmarkService.fetchBenchmarks(scope),
    enabled: !!scope.organizationId,
  });
  return {
    benchmarks: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export function usePublishedBenchmark(
  scope: TenantScope,
  boardModelId: string,
) {
  const query = useQuery({
    queryKey: benchmarkKeys.publishedForModel(
      scope.organizationId,
      boardModelId,
    ),
    queryFn: () =>
      benchmarkService.fetchPublishedBenchmarkForModel(scope, boardModelId),
    enabled: !!scope.organizationId && !!boardModelId,
  });
  return {
    benchmark: query.data ?? undefined,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
