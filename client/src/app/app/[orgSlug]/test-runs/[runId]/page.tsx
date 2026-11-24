import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { TestRunDetailView } from "@/views/test-run-detail-view";

export const metadata = { title: "Test run" };

export default async function TestRunPage({
  params,
}: PageProps<"/app/[orgSlug]/test-runs/[runId]">) {
  const { orgSlug, runId } = await params;
  const organization = await resolveOrganization(orgSlug);
  return (
    <TestRunDetailView
      scope={scopeFor(organization)}
      orgSlug={orgSlug}
      runId={runId}
    />
  );
}
