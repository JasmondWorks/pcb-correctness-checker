import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Owns label, hint, error and vertical spacing for every typed field, so the
 * rhythm and error styling are defined exactly once.
 */
export function Field({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-state-fail">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-brand-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
