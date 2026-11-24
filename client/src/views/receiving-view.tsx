"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SelectField } from "@/components/form/select-field";
import { InputField } from "@/components/form/input-field";
import { DataTable, type Column } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { ScanOutcomeBadge } from "@/components/common/status-badge";
import { StatCard } from "@/components/widgets/stat-card";
import { useReceivingScans } from "@/services/boards/boards.hooks";
import { useSerialBatches } from "@/services/serial-batches/serial-batches.hooks";
import { useUserLookup } from "@/services/users/users.hooks";
import type { ReceivingScan } from "@/services/boards/boards.schema";
import { formatDateTime } from "@/lib/format";
import type { TenantScope } from "@/types/api";

/**
 * Goods-in reconciliation: what was scanned against what was issued. Missing,
 * duplicate and unexpected serials are the whole reason this screen exists.
 */
export function ReceivingView({ scope }: { scope: TenantScope }) {
  const { serialBatches } = useSerialBatches(scope);
  const [batchId, setBatchId] = React.useState("");
  const [query, setQuery] = React.useState("");

  const { scans, isLoading } = useReceivingScans(scope, batchId || undefined);
  const { nameById } = useUserLookup(scope);

  const rows = scans.filter(
    (scan) => !query || scan.serial.toLowerCase().includes(query.toLowerCase()),
  );

  const count = (outcome: ReceivingScan["outcome"]) =>
    scans.filter((scan) => scan.outcome === outcome).length;

  const columns: Column<ReceivingScan>[] = [
    {
      key: "serial",
      header: "Serial",
      className: "font-mono text-xs font-semibold",
      cell: (scan) => scan.serial,
    },
    {
      key: "batch",
      header: "Batch",
      className: "text-xs",
      cell: (scan) =>
        serialBatches.find((batch) => batch.id === scan.serialBatchId)
          ?.batchCode ?? "—",
    },
    {
      key: "outcome",
      header: "Reconciliation",
      cell: (scan) => <ScanOutcomeBadge outcome={scan.outcome} />,
    },
    {
      key: "scannedAt",
      header: "Scanned",
      className: "text-xs tabular-nums text-brand-muted",
      cell: (scan) => formatDateTime(scan.scannedAt),
    },
    {
      key: "scannedBy",
      header: "Scanned by",
      className: "text-xs",
      cell: (scan) => nameById(scan.scannedByUserId),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Receiving"
        description="Scan boards as they arrive. Each scan is checked against the serials that were issued to the fabricator, so anything missing, scanned twice or never issued is flagged straight away."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Matched" value={count("matched")} tone="pass" />
        <StatCard
          label="Issued but not scanned"
          value={count("missing")}
          tone={count("missing") ? "fail" : "neutral"}
          caption="Boards that never arrived."
        />
        <StatCard
          label="Scanned twice"
          value={count("duplicate")}
          tone={count("duplicate") ? "warn" : "neutral"}
        />
        <StatCard
          label="Not on the issued list"
          value={count("unexpected")}
          tone={count("unexpected") ? "warn" : "neutral"}
          caption="A serial nobody issued."
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Scan a board</CardTitle>
          <span className="text-xs text-brand-muted">
            Wire this to the handheld scanner once the backend is live
          </span>
        </CardHeader>
        <CardContent className="grid gap-4 py-5 sm:grid-cols-2">
          <SelectField
            label="Batch"
            placeholder="All batches"
            value={batchId}
            onChange={(event) => setBatchId(event.target.value)}
            options={serialBatches.map((batch) => ({
              label: `${batch.batchCode} · ${batch.quantity} boards`,
              value: batch.id,
            }))}
          />
          <InputField
            label="Serial"
            placeholder="Scan the QR or barcode"
            hint="The serial the fabricator marked on the board."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(scan) => scan.id}
          isLoading={isLoading}
          rowTone={(scan) => (scan.outcome === "matched" ? undefined : "fail")}
          emptyTitle="Nothing scanned yet"
          emptyDescription="Scans appear here as boards come through goods-in."
        />
      </Card>
    </div>
  );
}
