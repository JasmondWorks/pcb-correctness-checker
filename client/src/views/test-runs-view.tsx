"use client";

import * as React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InputField } from "@/components/form/input-field";
import { SelectField } from "@/components/form/select-field";
import { DataTable, type Column } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { RunStatusBadge } from "@/components/common/status-badge";
import { useBoardModels } from "@/services/board-models/board-models.hooks";
import { useFixtures } from "@/services/fixtures/fixtures.hooks";
import { useTestRuns } from "@/services/test-runs/test-runs.hooks";
import { useUserLookup } from "@/services/users/users.hooks";
import { failedPointIds, type TestRun } from "@/services/test-runs/test-runs.schema";
import { formatDateTime, formatDuration } from "@/lib/format";
import type { TenantScope } from "@/types/api";

export function TestRunsView({
  scope,
  orgSlug,
}: {
  scope: TenantScope;
  orgSlug: string;
}) {
  const [serialQuery, setSerialQuery] = React.useState("");
  const [modelId, setModelId] = React.useState("");
  const [status, setStatus] = React.useState("");

  const { testRuns, isLoading } = useTestRuns(scope);
  const { boardModels } = useBoardModels(scope);
  const { fixtures } = useFixtures(scope);
  const { nameById } = useUserLookup(scope);

  const modelName = (id: string) =>
    boardModels.find((model) => model.id === id)?.name ?? "—";
  const fixtureName = (id: string) =>
    fixtures.find((fixture) => fixture.id === id)?.name ?? "—";

  const rows = testRuns.filter(
    (run) =>
      (!serialQuery ||
        run.boardSerial.toLowerCase().includes(serialQuery.toLowerCase()) ||
        run.runCode.toLowerCase().includes(serialQuery.toLowerCase())) &&
      (!modelId || run.boardModelId === modelId) &&
      (!status || run.status === status),
  );

  const columns: Column<TestRun>[] = [
    {
      key: "serial",
      header: "Board serial",
      className: "font-mono text-xs font-semibold",
      cell: (run) => (
        <Link
          href={`/app/${orgSlug}/test-runs/${run.id}`}
          className="hover:underline"
        >
          {run.boardSerial}
        </Link>
      ),
    },
    {
      key: "run",
      header: "Run",
      cell: (run) => (
        <span className="flex flex-col">
          <span className="font-mono text-xs">{run.runCode}</span>
          <span className="text-xs text-brand-muted">
            {modelName(run.boardModelId)}
          </span>
        </span>
      ),
    },
    {
      key: "benchmark",
      header: "Benchmark",
      cell: (run) => <Badge tone="outline">v{run.benchmarkVersion}</Badge>,
    },
    {
      key: "fixture",
      header: "Fixture",
      cell: (run) => (
        <span className="flex flex-col">
          <span className="text-xs font-medium">{run.fixtureCode}</span>
          <span className="text-xs text-brand-muted">
            {fixtureName(run.fixtureId)}
          </span>
        </span>
      ),
    },
    {
      key: "people",
      header: "Operator / assembler",
      cell: (run) => (
        <span className="flex flex-col text-xs">
          <span>{nameById(run.operatorUserId)}</span>
          <span className="text-brand-muted">
            {nameById(run.assemblerUserId)}
          </span>
        </span>
      ),
    },
    {
      key: "points",
      header: "Points",
      cell: (run) => {
        const failing = failedPointIds(run);
        return failing.length === 0 ? (
          <span className="text-xs text-brand-muted">
            {run.summary.passed} of {run.summary.total} in tolerance
          </span>
        ) : (
          <span className="text-xs font-medium text-state-fail">
            {failing.join(", ")} out of tolerance
          </span>
        );
      },
    },
    {
      key: "started",
      header: "Started",
      className: "text-xs tabular-nums text-brand-muted",
      cell: (run) => formatDateTime(run.startedAt),
    },
    {
      key: "duration",
      header: "Took",
      className: "text-xs tabular-nums text-brand-muted",
      cell: (run) => formatDuration(run.durationMs),
    },
    {
      key: "status",
      header: "Result",
      cell: (run) => <RunStatusBadge status={run.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Test runs"
        description="Every run ever recorded, with the operator, the assembler, the fixture and the benchmark version it was tested against."
      />

      <Card className="p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <InputField
            label="Search"
            placeholder="Board serial or run code"
            value={serialQuery}
            onChange={(event) => setSerialQuery(event.target.value)}
          />
          <SelectField
            label="Board model"
            placeholder="All models"
            value={modelId}
            onChange={(event) => setModelId(event.target.value)}
            options={boardModels.map((model) => ({
              label: model.name,
              value: model.id,
            }))}
          />
          <SelectField
            label="Result"
            placeholder="Any result"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={[
              { label: "Passed", value: "passed" },
              { label: "Failed", value: "failed" },
              { label: "Running", value: "running" },
              { label: "Aborted", value: "aborted" },
            ]}
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(run) => run.id}
          isLoading={isLoading}
          rowTone={(run) => (run.status === "failed" ? "fail" : undefined)}
          emptyTitle="No runs match these filters"
          emptyDescription="Clear the search or pick a different board model."
        />
      </Card>
    </div>
  );
}
