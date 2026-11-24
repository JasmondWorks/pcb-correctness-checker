import * as React from "react";
import { cn } from "@/lib/utils";

export type DescriptionItem = {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
};

/** Used for trace records, where label/value pairs are the whole point. */
export function DescriptionList({
  items,
  className,
  columns = 2,
}: {
  items: DescriptionItem[];
  className?: string;
  columns?: 1 | 2 | 3;
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-4",
        columns === 1 && "grid-cols-1",
        columns === 2 && "grid-cols-1 sm:grid-cols-2",
        columns === 3 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="space-y-0.5">
          <dt className="text-xs font-medium uppercase tracking-wide text-brand-muted">
            {item.label}
          </dt>
          <dd
            className={cn(
              "text-sm text-foreground",
              item.mono && "font-mono text-[0.8rem]",
            )}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
