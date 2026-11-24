"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import {
  FixtureStatusBadge,
  RunStatusBadge,
} from "@/components/common/status-badge";
import { StatCard } from "@/components/widgets/stat-card";
import { readingSentence } from "@/components/widgets/readings-table";
import { useBoards } from "@/services/boards/boards.hooks";
import { useFixtures } from "@/services/fixtures/fixtures.hooks";
import { useTestRuns } from "@/services/test-runs/test-runs.hooks";
import { useUserLookup } from "@/services/users/users.hooks";
import { formatDateTime, formatPercent } from "@/lib/format";
import type { TenantScope } from "@/types/api";

export function OverviewView({
  scope,
  orgSlug,
}: {
  scope: TenantScope;
  orgSlug: string;
}) {
  const { testRuns, isLoading: runsLoading } = useTestRuns(scope);
  const { fixtures } = useFixtures(scope);
  const { boards } = useBoards(scope);
  const { nameById } = useUserLookup(scope);

  const finished = testRuns.filter((run) => run.status !== "running");
  const passed = finished.filter((run) => run.status === "passed").length;
  const passRate = finished.length ? (passed / finished.length) * 100 : 0;
  const awaitingTest = boards.filter(
    (board) => board.status === "assembled" || board.status === "received",
  ).length;

  /* Which test points fail most often, by ID — the list to act on. */
  const failureCounts = new Map<string, { label: string; count: number }>();
  for (const run of finished) {
    for (const reading of run.readings) {
      if (reading.verdict !== "fail") continue;
      const key = `${run.boardModelId}:${reading.tpId}`;
      const existing = failureCounts.get(key);
      failureCounts.set(key, {
        label: `${reading.tpId} · ${reading.name}`,
        count: (existing?.count ?? 0) + 1,
      });
    }
  }
  const topFailures = [...failureCounts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentRuns = testRuns.slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="What the line is doing right now, and what has failed recently."
        actions={
          <Link
            href={`/app/${orgSlug}/test-runs`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            All test runs
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Test runs recorded"
          value={testRuns.length}
          caption="Every run is kept with its raw readings."
        />
        <StatCard
          label="Pass rate"
          value={formatPercent(passRate, 1)}
          tone={passRate >= 80 ? "pass" : "warn"}
          caption={`${passed} of ${finished.length} finished runs passed.`}
        />
        <StatCard
          label="Boards awaiting test"
          value={awaitingTest}
          tone="brand"
          caption="Received or assembled, not yet tested."
        />
        <StatCard
          label="Fixtures online"
          value={`${fixtures.filter((f) => f.status !== "offline" && f.status !== "maintenance").length} / ${fixtures.length}`}
          caption="Bed-of-nails rigs reporting in."
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Latest test runs</CardTitle>
            <Link
              href={`/app/${orgSlug}/test-runs`}
              className="text-xs font-medium text-brand-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {runsLoading ? (
              <p className="px-5 py-6 text-sm text-brand-muted">Loading…</p>
            ) : recentRuns.length === 0 ? (
              <EmptyState
                className="m-4"
                title="No runs yet"
                description="Runs appear here as soon as a fixture reports a board."
              />
            ) : (
              recentRuns.map((run) => (
                <Link
                  key={run.id}
                  href={`/app/${orgSlug}/test-runs/${run.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-muted/60"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="font-mono text-xs font-semibold">
                      {run.boardSerial}
                    </span>
                    <span className="text-xs text-brand-muted">
                      {run.runCode} · benchmark v{run.benchmarkVersion} ·{" "}
                      {run.fixtureCode} · {nameById(run.operatorUserId)}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-xs tabular-nums text-brand-muted">
                      {formatDateTime(run.startedAt)}
                    </span>
                    <RunStatusBadge status={run.status} />
                  </span>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Fixtures</CardTitle>
              <Link
                href={`/app/${orgSlug}/fixtures`}
                className="text-xs font-medium text-brand-primary hover:underline"
              >
                Manage
              </Link>
            </CardHeader>
            <CardContent className="space-y-3 p-5">
              {fixtures.map((fixture) => (
                <div
                  key={fixture.id}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="flex flex-col">
                    <span className="text-sm font-medium">
                      {fixture.fixtureCode} · {fixture.name}
                    </span>
                    <span className="text-xs text-brand-muted">
                      {fixture.currentBoardSerial
                        ? `Testing ${fixture.currentBoardSerial}`
                        : fixture.location}
                    </span>
                  </span>
                  <FixtureStatusBadge status={fixture.status} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-state-warn" />
                Points failing most often
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-5">
              {topFailures.length === 0 ? (
                <p className="text-sm text-brand-muted">
                  Nothing has failed yet.
                </p>
              ) : (
                topFailures.map((failure) => (
                  <div
                    key={failure.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="truncate">{failure.label}</span>
                    <Badge tone="fail">{failure.count}</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Most recent out-of-tolerance readings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 p-5">
          {finished
            .flatMap((run) =>
              run.readings
                .filter((reading) => reading.verdict === "fail")
                .map((reading) => ({ run, reading })),
            )
            .slice(0, 6)
            .map(({ run, reading }) => (
              <Link
                key={`${run.id}-${reading.tpId}`}
                href={`/app/${orgSlug}/test-runs/${run.id}`}
                className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-sm transition-colors hover:bg-muted/60"
              >
                <span className="min-w-0 truncate">
                  <span className="font-mono text-xs font-semibold">
                    {run.boardSerial}
                  </span>{" "}
                  — {readingSentence(reading)}
                </span>
                <ArrowRight className="size-4 shrink-0 text-brand-muted" />
              </Link>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
