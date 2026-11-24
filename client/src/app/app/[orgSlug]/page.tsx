import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { OverviewView } from "@/views/overview-view";

export const metadata = { title: "Overview" };

export default async function OverviewPage({
  params,
}: PageProps<"/app/[orgSlug]">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);
  return <OverviewView scope={scopeFor(organization)} orgSlug={orgSlug} />;
}
