import { z } from "zod";
import { api } from "@/lib/api-client";
import { USE_MOCKS } from "@/lib/constants";
import { mockResponse, notFound } from "@/lib/mock-transport";
import { mockUsers } from "@/mocks/mock-data";
import type { TenantScope } from "@/types/api";
import { userSchema, type User } from "./users.schema";

export const userService = {
  /** Tenant-scoped by `organizationId`, like every call in this app. */
  fetchUsers: ({ organizationId }: TenantScope): Promise<User[]> =>
    USE_MOCKS
      ? mockResponse(mockUsers.filter((u) => u.organizationId === organizationId))
      : api.get("/users", z.array(userSchema), { params: { organizationId } }),

  fetchUser: ({ organizationId }: TenantScope, id: string): Promise<User> => {
    if (!USE_MOCKS)
      return api.get(`/users/${id}`, userSchema, { params: { organizationId } });
    const user = mockUsers.find(
      (u) => u.id === id && u.organizationId === organizationId,
    );
    return user ? mockResponse(user) : notFound(`User ${id}`);
  },
};
