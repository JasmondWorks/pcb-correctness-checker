import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { BoardModelDetailView } from "@/views/board-model-detail-view";

export const metadata = { title: "Benchmark" };

export default async function BoardModelPage({
  params,
}: PageProps<"/app/[orgSlug]/board-models/[modelId]">) {
  const { orgSlug, modelId } = await params;
  const organization = await resolveOrganization(orgSlug);
  return (
    <BoardModelDetailView
      scope={scopeFor(organization)}
      orgSlug={orgSlug}
      modelId={modelId}
    />
  );
}
