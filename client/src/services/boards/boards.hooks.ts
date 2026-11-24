"use client";

import { useQuery } from "@tanstack/react-query";
import type { TenantScope } from "@/types/api";
import { boardService } from "./boards.service";

export const boardKeys = {
  all: ["boards"] as const,
  lists: (organizationId: string, filters?: Record<string, unknown>) =>
    [...boardKeys.all, "list", organizationId, filters ?? {}] as const,
  detail: (organizationId: string, serial: string) =>
    [...boardKeys.all, "detail", organizationId, serial] as const,
  scans: (organizationId: string, serialBatchId?: string) =>
    [...boardKeys.all, "scans", organizationId, serialBatchId ?? "all"] as const,
};

export function useBoards(
  scope: TenantScope,
  filters?: { boardModelId?: string; serialBatchId?: string },
) {
  const query = useQuery({
    queryKey: boardKeys.lists(scope.organizationId, filters),
    queryFn: () => boardService.fetchBoards(scope, filters),
    enabled: !!scope.organizationId,
  });
  return {
    boards: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export function useBoard(scope: TenantScope, serial: string) {
  const query = useQuery({
    queryKey: boardKeys.detail(scope.organizationId, serial),
    queryFn: () => boardService.fetchBoardBySerial(scope, serial),
    enabled: !!scope.organizationId && !!serial,
  });
  return {
    board: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export function useReceivingScans(scope: TenantScope, serialBatchId?: string) {
  const query = useQuery({
    queryKey: boardKeys.scans(scope.organizationId, serialBatchId),
    queryFn: () => boardService.fetchReceivingScans(scope, serialBatchId),
    enabled: !!scope.organizationId,
  });
  return {
    scans: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
