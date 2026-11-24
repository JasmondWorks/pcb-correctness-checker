import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { TeamView } from "@/views/team-view";

export const metadata = { title: "Team" };

export default async function TeamPage({
  params,
}: PageProps<"/app/[orgSlug]/team">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);
  return <TeamView scope={scopeFor(organization)} />;
}
