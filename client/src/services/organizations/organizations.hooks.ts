"use client";

import { useQuery } from "@tanstack/react-query";
import { organizationService } from "./organizations.service";

export const organizationKeys = {
  all: ["organizations"] as const,
  lists: () => [...organizationKeys.all, "list"] as const,
  detail: (slug: string) =>
    [...organizationKeys.all, "detail", slug] as const,
};

export function useOrganizations() {
  const query = useQuery({
    queryKey: organizationKeys.lists(),
    queryFn: organizationService.fetchOrganizations,
  });
  return {
    organizations: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export function useOrganization(slug: string) {
  const query = useQuery({
    queryKey: organizationKeys.detail(slug),
    queryFn: () => organizationService.fetchOrganizationBySlug(slug),
    enabled: !!slug,
  });
  return {
    organization: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
