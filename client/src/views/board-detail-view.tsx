"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { DescriptionList } from "@/components/common/description-list";
import {
  BoardStatusBadge,
  RunStatusBadge,
} from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import { useBoard } from "@/services/boards/boards.hooks";
import { useBoardModel } from "@/services/board-models/board-models.hooks";
import { useTestRuns } from "@/services/test-runs/test-runs.hooks";
import { useUserLookup } from "@/services/users/users.hooks";
import { failedPointIds } from "@/services/test-runs/test-runs.schema";
import { formatDateTime, formatDuration } from "@/lib/format";
import type { TenantScope } from "@/types/api";

export function BoardDetailView({
  scope,
  orgSlug,
  serial,
}: {
  scope: TenantScope;
  orgSlug: string;
  serial: string;
}) {
  const { board, isLoading } = useBoard(scope, serial);
  const { boardModel } = useBoardModel(scope, board?.boardModelId ?? "");
  const { testRuns } = useTestRuns(scope, { boardSerial: serial });
  const { nameById } = useUserLookup(scope);

  if (isLoading || !board) {
    return <Skeleton className="h-48 w-full" />;
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/app/${orgSlug}/boards`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to boards
      </Link>

      <PageHeader
        title={board.serial}
        description={`${boardModel?.name ?? "Board"} · ${boardModel?.revision ?? ""}`}
        actions={<BoardStatusBadge status={board.status} />}
      />

      <Card>
        <CardHeader>
          <CardTitle>History of this board</CardTitle>
        </CardHeader>
        <CardContent className="py-5">
          <DescriptionList
            columns={3}
            items={[
              { label: "Serial", value: board.serial, mono: true },
              { label: "Board model", value: boardModel?.name ?? "—" },
              { label: "Received at goods-in", value: formatDateTime(board.receivedAt) },
              { label: "Scanned by", value: nameById(board.scannedByUserId) },
              { label: "Assembled", value: formatDateTime(board.assembledAt) },
              { label: "Assembled by", value: nameById(board.assembledByUserId) },
              { label: "Test runs", value: board.testRunCount },
              { label: "Notes", value: board.notes ?? "None" },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test runs for this board</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 py-5">
          {testRuns.length === 0 ? (
            <EmptyState
              title="This board has not been tested yet"
              description="It will appear here the moment a fixture reports a reading against this serial."
            />
          ) : (
            testRuns.map((run) => {
              const failing = failedPointIds(run);
              return (
                <Link
                  key={run.id}
                  href={`/app/${orgSlug}/test-runs/${run.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border px-4 py-3 transition-colors hover:bg-muted/60"
                >
                  <span className="flex flex-col">
                    <span className="font-mono text-xs font-semibold">
                      {run.runCode}
                    </span>
                    <span className="text-xs text-brand-muted">
                      benchmark v{run.benchmarkVersion} · {run.fixtureCode} ·{" "}
                      {nameById(run.operatorUserId)} ·{" "}
                      {formatDuration(run.durationMs)}
                    </span>
                    {failing.length > 0 ? (
                      <span className="text-xs font-medium text-state-fail">
                        {failing.join(", ")} out of tolerance
                      </span>
                    ) : null}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-xs tabular-nums text-brand-muted">
                      {formatDateTime(run.startedAt)}
                    </span>
                    <RunStatusBadge status={run.status} />
                  </span>
                </Link>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
