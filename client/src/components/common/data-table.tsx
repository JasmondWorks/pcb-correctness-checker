"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrapper,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "./empty-state";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
};

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  isLoading,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  selectedId,
  onSelect,
  rowTone,
}: {
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Lets a table tint failing rows without the caller restyling cells. */
  rowTone?: (row: T) => "pass" | "fail" | "pending" | undefined;
}) {
  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="p-4">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <TableWrapper>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableHeaderCell
                key={column.key}
                className={column.headerClassName}
              >
                {column.header}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const id = getRowId(row);
            const isSelected = selectedId === id;
            const tone = rowTone?.(row);
            return (
              <TableRow
                key={id}
                onClick={onSelect ? () => onSelect(id) : undefined}
                aria-selected={isSelected}
                className={cn(
                  onSelect && "cursor-pointer hover:bg-muted/70",
                  tone === "fail" && "bg-state-failSoft/60",
                  isSelected && "bg-brand-primaryVeryLight hover:bg-brand-primaryVeryLight",
                )}
              >
                {columns.map((column) => (
                  <TableCell key={column.key} className={column.className}>
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableWrapper>
  );
}
