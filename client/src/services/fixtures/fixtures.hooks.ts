"use client";

import { useQuery } from "@tanstack/react-query";
import type { TenantScope } from "@/types/api";
import { fixtureService } from "./fixtures.service";

export const fixtureKeys = {
  all: ["fixtures"] as const,
  lists: (organizationId: string) =>
    [...fixtureKeys.all, "list", organizationId] as const,
  detail: (organizationId: string, id: string) =>
    [...fixtureKeys.all, "detail", organizationId, id] as const,
};

export function useFixtures(scope: TenantScope) {
  const query = useQuery({
    queryKey: fixtureKeys.lists(scope.organizationId),
    queryFn: () => fixtureService.fetchFixtures(scope),
    enabled: !!scope.organizationId,
    /** Fixtures stream over WebSocket later; polling stands in for now. */
    refetchInterval: 15_000,
  });
  return {
    fixtures: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
