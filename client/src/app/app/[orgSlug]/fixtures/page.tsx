import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { FixturesView } from "@/views/fixtures-view";

export const metadata = { title: "Fixtures" };

export default async function FixturesPage({
  params,
}: PageProps<"/app/[orgSlug]/fixtures">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);
  return (
    <FixturesView
      scope={scopeFor(organization)}
      deviceTokenLast4={organization.deviceTokenLast4}
    />
  );
}
