import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral:
          "border-border bg-state-pendingSoft text-brand-muted",
        brand:
          "border-transparent bg-brand-primaryVeryLight text-brand-primary",
        pass: "border-transparent bg-state-passSoft text-state-pass",
        fail: "border-transparent bg-state-failSoft text-state-fail",
        warn: "border-transparent bg-state-warnSoft text-state-warn",
        outline: "border-border bg-transparent text-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { badgeVariants };
