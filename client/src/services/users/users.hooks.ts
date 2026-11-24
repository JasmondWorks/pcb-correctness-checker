"use client";

import { useQuery } from "@tanstack/react-query";
import type { TenantScope } from "@/types/api";
import { userService } from "./users.service";
import { fullName, type User } from "./users.schema";

export const userKeys = {
  all: ["users"] as const,
  lists: (organizationId: string) =>
    [...userKeys.all, "list", organizationId] as const,
  detail: (organizationId: string, id: string) =>
    [...userKeys.all, "detail", organizationId, id] as const,
};

export function useUsers(scope: TenantScope) {
  const query = useQuery({
    queryKey: userKeys.lists(scope.organizationId),
    queryFn: () => userService.fetchUsers(scope),
    enabled: !!scope.organizationId,
  });
  return {
    users: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

/** Lookup map for rendering operator/assembler names against an ID. */
export function useUserLookup(scope: TenantScope) {
  const { users, isLoading } = useUsers(scope);
  const byId = new Map<string, User>(users.map((u) => [u.id, u]));
  return {
    users,
    isLoading,
    userById: (id: string | null) => (id ? byId.get(id) : undefined),
    nameById: (id: string | null) => {
      if (!id) return "—";
      const user = byId.get(id);
      return user ? fullName(user) : "Unknown user";
    },
  };
}
