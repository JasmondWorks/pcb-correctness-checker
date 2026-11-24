import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { TestRunsView } from "@/views/test-runs-view";

export const metadata = { title: "Test runs" };

export default async function TestRunsPage({
  params,
}: PageProps<"/app/[orgSlug]/test-runs">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);
  return <TestRunsView scope={scopeFor(organization)} orgSlug={orgSlug} />;
}
