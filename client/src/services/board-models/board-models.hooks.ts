"use client";

import { useQuery } from "@tanstack/react-query";
import type { TenantScope } from "@/types/api";
import { boardModelService } from "./board-models.service";

export const boardModelKeys = {
  all: ["board-models"] as const,
  lists: (organizationId: string) =>
    [...boardModelKeys.all, "list", organizationId] as const,
  detail: (organizationId: string, id: string) =>
    [...boardModelKeys.all, "detail", organizationId, id] as const,
  public: (slug: string) => [...boardModelKeys.all, "public", slug] as const,
};

export function useBoardModels(scope: TenantScope) {
  const query = useQuery({
    queryKey: boardModelKeys.lists(scope.organizationId),
    queryFn: () => boardModelService.fetchBoardModels(scope),
    enabled: !!scope.organizationId,
  });
  return {
    boardModels: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export function useBoardModel(scope: TenantScope, id: string) {
  const query = useQuery({
    queryKey: boardModelKeys.detail(scope.organizationId, id),
    queryFn: () => boardModelService.fetchBoardModel(scope, id),
    enabled: !!scope.organizationId && !!id,
  });
  return {
    boardModel: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
