"use client";

import { Download, QrCode } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { DescriptionList } from "@/components/common/description-list";
import { BatchStatusBadge } from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import { useSerialBatches } from "@/services/serial-batches/serial-batches.hooks";
import { useBoardModels } from "@/services/board-models/board-models.hooks";
import { useUserLookup } from "@/services/users/users.hooks";
import { MARKING_METHOD_LABELS } from "@/services/serial-batches/serial-batches.schema";
import { formatDate } from "@/lib/format";
import type { TenantScope } from "@/types/api";

/**
 * Serials are generated here, exported as a CSV, and sent with the fabrication
 * order. The fabricator marks each serial on its board.
 */
export function SerialsView({ scope }: { scope: TenantScope }) {
  const { serialBatches, isLoading } = useSerialBatches(scope);
  const { boardModels } = useBoardModels(scope);
  const { nameById } = useUserLookup(scope);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Serial batches"
        description="Generate unique serials, export them as a CSV, and send the list with the fabrication order. The fabricator laser marks or prints each serial on its board."
        actions={
          <Button variant="primary" size="sm">
            <QrCode />
            Generate serials
          </Button>
        }
      />

      {isLoading ? (
        <p className="text-sm text-brand-muted">Loading batches…</p>
      ) : serialBatches.length === 0 ? (
        <EmptyState
          icon={<QrCode className="size-6" />}
          title="No serial batches yet"
          description="Generate a batch of serials to send with your next order."
        />
      ) : (
        <div className="space-y-5">
          {serialBatches.map((batch) => {
            const model = boardModels.find(
              (candidate) => candidate.id === batch.boardModelId,
            );
            const r = batch.reconciliation;
            return (
              <Card key={batch.id}>
                <CardHeader>
                  <CardTitle>
                    {batch.batchCode} · {model?.name ?? "Board model"}
                  </CardTitle>
                  <span className="flex items-center gap-2">
                    <BatchStatusBadge status={batch.status} />
                    <Button variant="outline" size="sm">
                      <Download />
                      {batch.csvFileName}
                    </Button>
                  </span>
                </CardHeader>
                <CardContent className="space-y-4 py-5">
                  <DescriptionList
                    columns={3}
                    items={[
                      { label: "Serials issued", value: batch.quantity },
                      { label: "Serial prefix", value: batch.serialPrefix, mono: true },
                      {
                        label: "Marking",
                        value: MARKING_METHOD_LABELS[batch.markingMethod],
                      },
                      { label: "Fabricator", value: batch.fabricator },
                      { label: "Purchase order", value: batch.poNumber, mono: true },
                      { label: "Issued", value: formatDate(batch.issuedAt) },
                      {
                        label: "Issued by",
                        value: nameById(batch.issuedByUserId),
                      },
                      { label: "Received", value: formatDate(batch.receivedAt) },
                    ]}
                  />
                  <div className="flex flex-wrap gap-x-6 gap-y-1 rounded-md bg-muted/60 px-4 py-3 text-xs">
                    <span>
                      Expected <strong className="tabular-nums">{r.expected}</strong>
                    </span>
                    <span>
                      Scanned <strong className="tabular-nums">{r.scanned}</strong>
                    </span>
                    <span className="text-state-pass">
                      Matched <strong className="tabular-nums">{r.matched}</strong>
                    </span>
                    <span className={r.missing ? "text-state-fail" : undefined}>
                      Missing <strong className="tabular-nums">{r.missing}</strong>
                    </span>
                    <span className={r.duplicate ? "text-state-warn" : undefined}>
                      Scanned twice{" "}
                      <strong className="tabular-nums">{r.duplicate}</strong>
                    </span>
                    <span className={r.unexpected ? "text-state-warn" : undefined}>
                      Not issued{" "}
                      <strong className="tabular-nums">{r.unexpected}</strong>
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
