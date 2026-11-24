import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { BoardsView } from "@/views/boards-view";

export const metadata = { title: "Boards" };

export default async function BoardsPage({
  params,
}: PageProps<"/app/[orgSlug]/boards">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);
  return <BoardsView scope={scopeFor(organization)} orgSlug={orgSlug} />;
}
