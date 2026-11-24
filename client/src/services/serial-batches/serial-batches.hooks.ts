"use client";

import { useQuery } from "@tanstack/react-query";
import type { TenantScope } from "@/types/api";
import { serialBatchService } from "./serial-batches.service";

export const serialBatchKeys = {
  all: ["serial-batches"] as const,
  lists: (organizationId: string) =>
    [...serialBatchKeys.all, "list", organizationId] as const,
  detail: (organizationId: string, id: string) =>
    [...serialBatchKeys.all, "detail", organizationId, id] as const,
};

export function useSerialBatches(scope: TenantScope) {
  const query = useQuery({
    queryKey: serialBatchKeys.lists(scope.organizationId),
    queryFn: () => serialBatchService.fetchSerialBatches(scope),
    enabled: !!scope.organizationId,
  });
  return {
    serialBatches: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
