"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  CircuitBoard,
  ClipboardCheck,
  Cpu,
  Gauge,
  QrCode,
  ScanLine,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { OrgSwitcher } from "./org-switcher";

const NAV = [
  { href: "", label: "Overview", icon: Gauge },
  { href: "/test-runs", label: "Test runs", icon: ClipboardCheck },
  { href: "/fixtures", label: "Fixtures", icon: Cpu },
  { href: "/boards", label: "Boards", icon: CircuitBoard },
  { href: "/receiving", label: "Receiving", icon: ScanLine },
  { href: "/serials", label: "Serial batches", icon: QrCode },
  { href: "/board-models", label: "Board models", icon: Boxes },
  { href: "/team", label: "Team", icon: Users },
] as const;

export function AppShell({
  orgSlug,
  orgName,
  orgInitials,
  children,
}: {
  orgSlug: string;
  orgName: string;
  orgInitials: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const base = `/app/${orgSlug}`;
  const relativePath = pathname.startsWith(base)
    ? pathname.slice(base.length)
    : "";

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 border-b border-border bg-card px-4 py-5 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r lg:sticky lg:top-0">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-md bg-brand-primary text-xs font-bold text-primary-foreground">
            {orgInitials}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">{APP_NAME}</span>
            <span className="text-xs text-brand-muted">{orgName}</span>
          </span>
        </div>

        <OrgSwitcher currentSlug={orgSlug} currentPath={relativePath} />

        <nav className="flex flex-wrap gap-1 lg:flex-col">
          {NAV.map((item) => {
            const href = `${base}${item.href}`;
            const isActive =
              item.href === ""
                ? pathname === base || pathname === `${base}/`
                : pathname.startsWith(href);
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-brand-primaryVeryLight font-medium text-brand-primary"
                    : "text-brand-muted hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden lg:block">
          <Badge tone="outline">Mock data · no backend yet</Badge>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
