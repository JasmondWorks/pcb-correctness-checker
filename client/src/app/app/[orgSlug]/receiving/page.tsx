import { resolveOrganization, scopeFor } from "@/lib/tenant";
import { ReceivingView } from "@/views/receiving-view";

export const metadata = { title: "Receiving" };

export default async function ReceivingPage({
  params,
}: PageProps<"/app/[orgSlug]/receiving">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);
  return <ReceivingView scope={scopeFor(organization)} />;
}
