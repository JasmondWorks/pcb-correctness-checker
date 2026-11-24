"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { useUsers } from "@/services/users/users.hooks";
import { ROLE_LABELS, fullName, type User } from "@/services/users/users.schema";
import { formatDateTime } from "@/lib/format";
import type { TenantScope } from "@/types/api";

export function TeamView({ scope }: { scope: TenantScope }) {
  const { users, isLoading } = useUsers(scope);

  const columns: Column<User>[] = [
    {
      key: "name",
      header: "Name",
      cell: (user) => (
        <span className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-full bg-brand-primaryVeryLight text-[0.65rem] font-semibold text-brand-primary">
            {user.initials}
          </span>
          <span className="font-medium">{fullName(user)}</span>
        </span>
      ),
    },
    {
      key: "email",
      header: "Email",
      className: "text-xs text-brand-muted",
      cell: (user) => user.email,
    },
    {
      key: "role",
      header: "Role",
      cell: (user) => <Badge tone="brand">{ROLE_LABELS[user.role]}</Badge>,
    },
    {
      key: "active",
      header: "Status",
      cell: (user) => (
        <Badge tone={user.isActive ? "pass" : "neutral"}>
          {user.isActive ? "Active" : "Disabled"}
        </Badge>
      ),
    },
    {
      key: "lastActive",
      header: "Last active",
      className: "text-xs tabular-nums text-brand-muted",
      cell: (user) => formatDateTime(user.lastActiveAt),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        description="Everyone who can scan, assemble, test or sign off boards in this organization. Operators and assemblers are recorded on every run."
      />
      <Card className="overflow-hidden">
        <DataTable
          rows={users}
          columns={columns}
          getRowId={(user) => user.id}
          isLoading={isLoading}
          emptyTitle="No people yet"
        />
      </Card>
    </div>
  );
}
