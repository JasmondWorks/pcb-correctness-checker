"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { useOrganizations } from "@/services/organizations/organizations.hooks";

/**
 * Stands in for real tenant selection. The URL carries the tenant
 * (`/app/[orgSlug]/...`), so switching is a navigation, not app state.
 */
export function OrgSwitcher({
  currentSlug,
  currentPath,
}: {
  currentSlug: string;
  currentPath: string;
}) {
  const router = useRouter();
  const { organizations } = useOrganizations();

  const options = organizations.map((org) => ({
    label: org.name,
    value: org.slug,
  }));

  return (
    <Select
      aria-label="Organization"
      value={currentSlug}
      options={options.length ? options : [{ label: "Loading…", value: currentSlug }]}
      onChange={(event) =>
        router.push(`/app/${event.target.value}${currentPath}`)
      }
      className="h-9 w-full"
    />
  );
}
