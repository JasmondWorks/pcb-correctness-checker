import { notFound } from "next/navigation";
import { organizationService } from "@/services/organizations/organizations.service";
import type { Organization } from "@/services/organizations/organizations.schema";
import type { TenantScope } from "@/types/api";

/**
 * Resolves `/app/[orgSlug]/...` to the tenant. Every page in the app tree calls
 * this and passes the resulting scope down, so no component ever has to guess
 * which organization it is rendering.
 */
export async function resolveOrganization(
  orgSlug: string,
): Promise<Organization> {
  try {
    return await organizationService.fetchOrganizationBySlug(orgSlug);
  } catch {
    notFound();
  }
}

export function scopeFor(organization: Organization): TenantScope {
  return { organizationId: organization.id };
}

export function orgPath(orgSlug: string, path = "") {
  return `/app/${orgSlug}${path}`;
}
