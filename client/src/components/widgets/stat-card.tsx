import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  caption,
  tone = "neutral",
  className,
}: {
  label: string;
  value: React.ReactNode;
  caption?: string;
  tone?: "neutral" | "pass" | "fail" | "warn" | "brand";
  className?: string;
}) {
  return (
    <Card className={cn("px-5 py-4", className)}>
      <p className="text-xs font-medium uppercase tracking-wide text-brand-muted">
        {label}
      </p>
      <p
        className={cn(
          "mt-1.5 text-2xl font-semibold tabular-nums",
          tone === "pass" && "text-state-pass",
          tone === "fail" && "text-state-fail",
          tone === "warn" && "text-state-warn",
          tone === "brand" && "text-brand-primary",
        )}
      >
        {value}
      </p>
      {caption ? (
        <p className="mt-1 text-xs text-brand-muted">{caption}</p>
      ) : null}
    </Card>
  );
}
