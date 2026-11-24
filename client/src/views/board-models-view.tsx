"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { useBoardModels } from "@/services/board-models/board-models.hooks";
import { useBenchmarks } from "@/services/benchmarks/benchmarks.hooks";
import { useBoards } from "@/services/boards/boards.hooks";
import type { TenantScope } from "@/types/api";

export function BoardModelsView({
  scope,
  orgSlug,
}: {
  scope: TenantScope;
  orgSlug: string;
}) {
  const { boardModels, isLoading } = useBoardModels(scope);
  const { benchmarks } = useBenchmarks(scope);
  const { boards } = useBoards(scope);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Board models"
        description="One entry per board design. Each model carries its own versioned benchmark: the list of test points, where they sit on the board, and what each one should read."
      />

      {isLoading ? (
        <p className="text-sm text-brand-muted">Loading board models…</p>
      ) : boardModels.length === 0 ? (
        <EmptyState
          title="No board models yet"
          description="Add a board model to start issuing serials and writing a benchmark."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {boardModels.map((model) => {
            const published = benchmarks
              .filter(
                (benchmark) =>
                  benchmark.boardModelId === model.id &&
                  benchmark.status === "published",
              )
              .sort((a, b) => b.version - a.version)[0];
            const boardCount = boards.filter(
              (board) => board.boardModelId === model.id,
            ).length;

            return (
              <Card key={model.id}>
                <CardHeader>
                  <CardTitle>
                    {model.name} · {model.revision}
                  </CardTitle>
                  <Badge tone={model.status === "active" ? "pass" : "warn"}>
                    {model.status === "active" ? "In production" : "Pilot"}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4 py-5">
                  <p className="text-sm text-brand-muted">{model.description}</p>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-brand-muted">
                    <span>
                      Code{" "}
                      <span className="font-mono text-foreground">
                        {model.code}
                      </span>
                    </span>
                    <span>
                      {model.widthMm} × {model.heightMm} mm · {model.layerCount}{" "}
                      layers
                    </span>
                    <span>{boardCount} boards</span>
                    <span>
                      {published
                        ? `Benchmark v${published.version} · ${published.testPoints.length} test points`
                        : "No published benchmark"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/app/${orgSlug}/board-models/${model.id}`}
                      className={buttonVariants({ size: "sm" })}
                    >
                      Open benchmark
                    </Link>
                    <Link
                      href={`/m/${model.slug}`}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      <ExternalLink />
                      Public spec page
                    </Link>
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
