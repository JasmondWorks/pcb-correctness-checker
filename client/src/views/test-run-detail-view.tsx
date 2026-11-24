"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DescriptionList } from "@/components/common/description-list";
import { PageHeader } from "@/components/common/page-header";
import { RunStatusBadge } from "@/components/common/status-badge";
import { StatCard } from "@/components/widgets/stat-card";
import {
  BoardView2D,
  type BoardMarker,
  type BoardSide,
} from "@/components/widgets/board-view-2d";
import {
  ReadingsTable,
  measuredLabel,
} from "@/components/widgets/readings-table";
import { useBoardModel } from "@/services/board-models/board-models.hooks";
import { useTestRun } from "@/services/test-runs/test-runs.hooks";
import { useUserLookup } from "@/services/users/users.hooks";
import { useFixtures } from "@/services/fixtures/fixtures.hooks";
import { formatDateTime, formatDuration } from "@/lib/format";
import { formatMeasurement } from "@/types/measurement";
import type { TenantScope } from "@/types/api";

export function TestRunDetailView({
  scope,
  orgSlug,
  runId,
}: {
  scope: TenantScope;
  orgSlug: string;
  runId: string;
}) {
  const { testRun, isLoading } = useTestRun(scope, runId);
  const { boardModel } = useBoardModel(scope, testRun?.boardModelId ?? "");
  const { nameById } = useUserLookup(scope);
  const { fixtures } = useFixtures(scope);

  const [selectedTpId, setSelectedTpId] = React.useState<string | null>(null);
  const [side, setSide] = React.useState<BoardSide>("top");

  if (isLoading || !testRun) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const markers: BoardMarker[] = testRun.readings.map((reading) => ({
    tpId: reading.tpId,
    name: reading.name,
    side: reading.side,
    xPct: reading.xPct,
    yPct: reading.yPct,
    verdict: reading.verdict,
    readingLabel: `measured ${measuredLabel(reading)}`,
  }));

  const selectedReading = testRun.readings.find(
    (reading) => reading.tpId === selectedTpId,
  );

  /* Selecting a row jumps the board to the side that point lives on. */
  const selectTestPoint = (tpId: string) => {
    setSelectedTpId(tpId === selectedTpId ? null : tpId);
    const reading = testRun.readings.find((r) => r.tpId === tpId);
    if (reading) setSide(reading.side);
  };

  const fixture = fixtures.find((f) => f.id === testRun.fixtureId);

  return (
    <div className="space-y-6">
      <Link
        href={`/app/${orgSlug}/test-runs`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to test runs
      </Link>

      <PageHeader
        title={testRun.boardSerial}
        description={`${testRun.runCode} · ${boardModel?.name ?? "Board model"} · tested against benchmark v${testRun.benchmarkVersion}`}
        actions={
          <>
            <RunStatusBadge status={testRun.status} />
            <Badge tone="outline">
              <Download className="size-3" /> Export is coming
            </Badge>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Points tested" value={testRun.summary.total} />
        <StatCard
          label="In tolerance"
          value={testRun.summary.passed}
          tone="pass"
        />
        <StatCard
          label="Out of tolerance"
          value={testRun.summary.failed}
          tone={testRun.summary.failed > 0 ? "fail" : "neutral"}
        />
        <StatCard
          label="Still waiting"
          value={testRun.summary.pending}
          caption={testRun.status === "running" ? "Fixture is still probing." : undefined}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Board view</CardTitle>
            <span className="text-xs text-brand-muted">
              {boardModel?.revision}
            </span>
          </CardHeader>
          <CardContent>
            <BoardView2D
              boardName={boardModel?.name ?? "Board"}
              widthMm={boardModel?.widthMm ?? 100}
              heightMm={boardModel?.heightMm ?? 70}
              topImageUrl={boardModel?.topImageUrl ?? null}
              bottomImageUrl={boardModel?.bottomImageUrl ?? null}
              markers={markers}
              selectedTpId={selectedTpId}
              onSelectTestPoint={selectTestPoint}
              side={side}
              onSideChange={setSide}
            />
            {selectedReading ? (
              <div className="mt-4 rounded-md border border-border bg-muted/50 p-4">
                <p className="text-sm font-semibold">
                  {selectedReading.tpId} · {selectedReading.name}
                </p>
                <p className="mt-1 text-sm text-brand-muted">
                  measured{" "}
                  <span className="font-mono text-foreground">
                    {measuredLabel(selectedReading)}
                  </span>
                  , expected{" "}
                  <span className="font-mono text-foreground">
                    {selectedReading.quantity === "logic"
                      ? selectedReading.expectedLogic
                      : formatMeasurement(
                          selectedReading.expectedValue,
                          selectedReading.unit,
                          selectedReading.quantity,
                        )}
                  </span>
                </p>
                {selectedReading.rawSamples.length > 0 ? (
                  <p className="mt-2 font-mono text-xs text-brand-muted">
                    raw samples: {selectedReading.rawSamples.join(", ")}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="mt-4 text-xs text-brand-muted">
                Select a marker or a table row to see that point on its own.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Readings, by test point ID</CardTitle>
            <span className="text-xs text-brand-muted">
              Raw values, not just pass or fail
            </span>
          </CardHeader>
          <ReadingsTable
            readings={testRun.readings}
            selectedTpId={selectedTpId}
            onSelectTestPoint={selectTestPoint}
          />
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Trace record</CardTitle>
          <span className="text-xs text-brand-muted">
            Everything needed to reopen this run exactly as it was
          </span>
        </CardHeader>
        <CardContent className="py-5">
          <DescriptionList
            columns={3}
            items={[
              { label: "Board serial", value: testRun.boardSerial, mono: true },
              { label: "Run code", value: testRun.runCode, mono: true },
              {
                label: "Board model",
                value: `${boardModel?.name ?? "—"} · ${boardModel?.revision ?? ""}`,
              },
              {
                label: "Benchmark version",
                value: `v${testRun.benchmarkVersion}`,
              },
              { label: "Operator", value: nameById(testRun.operatorUserId) },
              { label: "Assembled by", value: nameById(testRun.assemblerUserId) },
              {
                label: "Fixture",
                value: `${testRun.fixtureCode}${fixture ? ` · ${fixture.name}` : ""}`,
              },
              {
                label: "Fixture firmware",
                value: testRun.firmwareVersion,
                mono: true,
              },
              { label: "Started", value: formatDateTime(testRun.startedAt) },
              { label: "Finished", value: formatDateTime(testRun.completedAt) },
              { label: "Took", value: formatDuration(testRun.durationMs) },
              {
                label: "Ambient temperature",
                value: `${testRun.ambientTempC} °C`,
              },
              {
                label: "Notes",
                value: testRun.notes ?? "None",
              },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
