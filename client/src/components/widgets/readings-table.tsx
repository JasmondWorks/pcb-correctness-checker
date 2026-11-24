"use client";

import * as React from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { VerdictBadge } from "@/components/common/status-badge";
import type { Reading } from "@/services/test-runs/test-runs.schema";
import { formatMeasurement, formatTolerance } from "@/types/measurement";
import { QUANTITY_LABELS } from "@/types/measurement";

/** `3.30 V` for numeric points, `high` for logic points. */
export function expectedLabel(reading: Reading) {
  if (reading.quantity === "logic") return reading.expectedLogic ?? "—";
  return formatMeasurement(reading.expectedValue, reading.unit, reading.quantity);
}

export function measuredLabel(reading: Reading) {
  if (reading.quantity === "logic") return reading.measuredLogic ?? "—";
  return formatMeasurement(reading.measuredValue, reading.unit, reading.quantity);
}

/** `TP7 · 3V3 rail · measured 2.91 V · expected 3.30 V` */
export function readingSentence(reading: Reading) {
  return `${reading.tpId} · ${reading.name} · measured ${measuredLabel(reading)} · expected ${expectedLabel(reading)}`;
}

/**
 * The run's raw readings, test point ID first. Selecting a row and selecting a
 * marker on the board view highlight each other.
 */
export function ReadingsTable({
  readings,
  selectedTpId,
  onSelectTestPoint,
}: {
  readings: Reading[];
  selectedTpId?: string | null;
  onSelectTestPoint?: (tpId: string) => void;
}) {
  const columns: Column<Reading>[] = [
    {
      key: "tpId",
      header: "ID",
      className: "font-mono text-xs font-semibold",
      cell: (reading) => reading.tpId,
    },
    {
      key: "name",
      header: "Test point",
      cell: (reading) => (
        <span className="flex flex-col">
          <span className="font-medium">{reading.name}</span>
          <span className="font-mono text-[0.7rem] text-brand-muted">
            {reading.net}
            {reading.side === "bottom" ? " · bottom side" : ""}
          </span>
        </span>
      ),
    },
    {
      key: "quantity",
      header: "Measures",
      cell: (reading) => (
        <span className="text-brand-muted">
          {QUANTITY_LABELS[reading.quantity]}
        </span>
      ),
    },
    {
      key: "measured",
      header: "Measured",
      className: "font-mono tabular-nums",
      cell: (reading) => measuredLabel(reading),
    },
    {
      key: "expected",
      header: "Expected",
      className: "font-mono tabular-nums text-brand-muted",
      cell: (reading) => (
        <span>
          {expectedLabel(reading)}
          {reading.quantity === "logic"
            ? ""
            : ` ${formatTolerance(reading.tolerance, reading.unit)}`}
        </span>
      ),
    },
    {
      key: "deviation",
      header: "Off by",
      className: "font-mono tabular-nums",
      cell: (reading) =>
        reading.deviationPct === null
          ? "—"
          : `${reading.deviationPct > 0 ? "+" : ""}${reading.deviationPct.toFixed(1)} %`,
    },
    {
      key: "verdict",
      header: "Result",
      cell: (reading) => <VerdictBadge verdict={reading.verdict} />,
    },
  ];

  return (
    <DataTable
      rows={[...readings].sort((a, b) => a.sequence - b.sequence)}
      columns={columns}
      getRowId={(reading) => reading.tpId}
      selectedId={selectedTpId ?? null}
      onSelect={onSelectTestPoint}
      rowTone={(reading) => reading.verdict}
      emptyTitle="No readings yet"
      emptyDescription="The fixture has not sent any measurements for this run."
    />
  );
}
