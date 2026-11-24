"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ImageUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable, type Column } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { DescriptionList } from "@/components/common/description-list";
import { EmptyState } from "@/components/common/empty-state";
import {
  BoardView2D,
  type BoardMarker,
  type BoardSide,
} from "@/components/widgets/board-view-2d";
import { useBoardModel } from "@/services/board-models/board-models.hooks";
import { usePublishedBenchmark } from "@/services/benchmarks/benchmarks.hooks";
import { useUserLookup } from "@/services/users/users.hooks";
import type { TestPoint } from "@/services/benchmarks/benchmarks.schema";
import {
  QUANTITY_LABELS,
  formatMeasurement,
  formatTolerance,
  limitsFor,
} from "@/types/measurement";
import { formatDate } from "@/lib/format";
import type { TenantScope } from "@/types/api";

export function BoardModelDetailView({
  scope,
  orgSlug,
  modelId,
}: {
  scope: TenantScope;
  orgSlug: string;
  modelId: string;
}) {
  const { boardModel, isLoading } = useBoardModel(scope, modelId);
  const { benchmark } = usePublishedBenchmark(scope, modelId);
  const { nameById } = useUserLookup(scope);

  const [selectedTpId, setSelectedTpId] = React.useState<string | null>(null);
  const [side, setSide] = React.useState<BoardSide>("top");

  if (isLoading || !boardModel) {
    return <Skeleton className="h-64 w-full" />;
  }

  const testPoints = [...(benchmark?.testPoints ?? [])].sort(
    (a, b) => a.sequence - b.sequence,
  );

  const markers: BoardMarker[] = testPoints.map((point) => ({
    tpId: point.tpId,
    name: point.name,
    side: point.side,
    xPct: point.xPct,
    yPct: point.yPct,
    /* No run in context, so nothing has a verdict here. */
    verdict: "pending",
    readingLabel: expectedFor(point),
  }));

  const selectTestPoint = (tpId: string) => {
    setSelectedTpId(tpId === selectedTpId ? null : tpId);
    const point = testPoints.find((candidate) => candidate.tpId === tpId);
    if (point) setSide(point.side);
  };

  const columns: Column<TestPoint>[] = [
    {
      key: "tpId",
      header: "ID",
      className: "font-mono text-xs font-semibold",
      cell: (point) => point.tpId,
    },
    {
      key: "name",
      header: "Test point",
      cell: (point) => (
        <span className="flex flex-col">
          <span className="font-medium">{point.name}</span>
          <span className="font-mono text-[0.7rem] text-brand-muted">
            {point.net}
            {point.side === "bottom" ? " · bottom side" : ""}
          </span>
        </span>
      ),
    },
    {
      key: "quantity",
      header: "Measures",
      className: "text-brand-muted",
      cell: (point) => QUANTITY_LABELS[point.quantity],
    },
    {
      key: "expected",
      header: "Expected",
      className: "font-mono tabular-nums",
      cell: (point) => expectedFor(point),
    },
    {
      key: "tolerance",
      header: "Tolerance",
      className: "font-mono text-xs tabular-nums text-brand-muted",
      cell: (point) =>
        point.quantity === "logic"
          ? "exact match"
          : formatTolerance(point.tolerance, point.unit),
    },
    {
      key: "band",
      header: "Accepted range",
      className: "font-mono text-xs tabular-nums text-brand-muted",
      cell: (point) => {
        if (point.quantity === "logic" || point.expectedValue === null)
          return point.expectedLogic ?? "—";
        const { min, max } = limitsFor(point.expectedValue, point.tolerance);
        return `${formatMeasurement(min, point.unit)} – ${formatMeasurement(max, point.unit)}`;
      },
    },
    {
      key: "position",
      header: "Position",
      className: "text-xs tabular-nums text-brand-muted",
      cell: (point) => `${point.xPct} % / ${point.yPct} %`,
    },
  ];

  return (
    <div className="space-y-6">
      <Link
        href={`/app/${orgSlug}/board-models`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to board models
      </Link>

      <PageHeader
        title={`${boardModel.name} · ${boardModel.revision}`}
        description={boardModel.description}
        actions={
          <Link
            href={`/m/${boardModel.slug}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ExternalLink />
            Public spec page
          </Link>
        }
      />

      {benchmark ? (
        <Card className="border-brand-primaryLight/40 bg-brand-primaryVeryLight/50">
          <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-sm">
            <Badge tone="brand">Benchmark v{benchmark.version}</Badge>
            <span>{benchmark.testPoints.length} test points, TP1 to TP{benchmark.testPoints.length}</span>
            <span className="text-brand-muted">
              Published {formatDate(benchmark.publishedAt)} by{" "}
              {nameById(benchmark.publishedByUserId)}
            </span>
            <span className="w-full text-xs text-brand-muted">
              {benchmark.notes}
            </span>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No published benchmark for this model"
          description="Add test points and publish a version before boards of this model can be tested."
        />
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle>Board view</CardTitle>
            <span className="inline-flex items-center gap-1.5 text-xs text-brand-muted">
              <ImageUp className="size-3.5" />
              {boardModel.topImageUrl
                ? "Top view uploaded"
                : "No image uploaded yet"}
            </span>
          </CardHeader>
          <CardContent>
            <BoardView2D
              boardName={boardModel.name}
              widthMm={boardModel.widthMm}
              heightMm={boardModel.heightMm}
              topImageUrl={boardModel.topImageUrl}
              bottomImageUrl={boardModel.bottomImageUrl}
              markers={markers}
              selectedTpId={selectedTpId}
              onSelectTestPoint={selectTestPoint}
              side={side}
              onSideChange={setSide}
            />
            <p className="mt-4 text-xs text-brand-muted">
              Each marker is labelled with the same ID that is silkscreened next
              to the pad on the real board, so anyone can find the point by hand.
            </p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Test points</CardTitle>
            <span className="text-xs text-brand-muted">
              IDs are never reused or renumbered once published
            </span>
          </CardHeader>
          <DataTable
            rows={testPoints}
            columns={columns}
            getRowId={(point) => point.tpId}
            selectedId={selectedTpId}
            onSelect={selectTestPoint}
            emptyTitle="No test points yet"
            emptyDescription="Add TP1 onwards, each with a position and an expected value."
          />
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Model details</CardTitle>
        </CardHeader>
        <CardContent className="py-5">
          <DescriptionList
            columns={3}
            items={[
              { label: "Internal code", value: boardModel.code, mono: true },
              { label: "Revision", value: boardModel.revision },
              { label: "Board size", value: `${boardModel.widthMm} × ${boardModel.heightMm} mm` },
              { label: "Layers", value: boardModel.layerCount },
              {
                label: "Designed in",
                value: boardModel.designTool === "kicad" ? "KiCad" : "Altium",
              },
              { label: "Fabricator", value: boardModel.fabricator },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function expectedFor(point: TestPoint) {
  if (point.quantity === "logic") return point.expectedLogic ?? "—";
  return formatMeasurement(point.expectedValue, point.unit, point.quantity);
}
