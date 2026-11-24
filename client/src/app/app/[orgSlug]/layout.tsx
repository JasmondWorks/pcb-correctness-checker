import { AppShell } from "@/components/widgets/app-shell";
import { resolveOrganization } from "@/lib/tenant";

export default async function OrgLayout({
  children,
  params,
}: LayoutProps<"/app/[orgSlug]">) {
  const { orgSlug } = await params;
  const organization = await resolveOrganization(orgSlug);

  return (
    <AppShell
      orgSlug={organization.slug}
      orgName={organization.name}
      orgInitials={organization.initials}
    >
      {children}
    </AppShell>
  );
}
