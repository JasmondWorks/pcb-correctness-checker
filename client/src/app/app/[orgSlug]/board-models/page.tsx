import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { BoardModelsView } from "@/views/board-models-view";

export const metadata = { title: "Board models" };

export default async function BoardModelsPage({
  params,
}: PageProps<"/app/[orgSlug]/board-models">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);
  return <BoardModelsView scope={scopeFor(organization)} orgSlug={orgSlug} />;
}
