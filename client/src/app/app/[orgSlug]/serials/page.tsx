import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { SerialsView } from "@/views/serials-view";

export const metadata = { title: "Serial batches" };

export default async function SerialsPage({
  params,
}: PageProps<"/app/[orgSlug]/serials">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);
  return <SerialsView scope={scopeFor(organization)} />;
}
