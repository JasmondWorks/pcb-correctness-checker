import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { BoardDetailView } from "@/views/board-detail-view";

export const metadata = { title: "Board" };

export default async function BoardPage({
  params,
}: PageProps<"/app/[orgSlug]/boards/[serial]">) {
  const { orgSlug, serial } = await params;
  const organization = await resolveOrganization(orgSlug);
  return (
    <BoardDetailView
      scope={scopeFor(organization)}
      orgSlug={orgSlug}
      serial={decodeURIComponent(serial)}
    />
  );
}
