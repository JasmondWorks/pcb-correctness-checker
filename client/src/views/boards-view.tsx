"use client";

import * as React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { InputField } from "@/components/form/input-field";
import { SelectField } from "@/components/form/select-field";
import { DataTable, type Column } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { BoardStatusBadge } from "@/components/common/status-badge";
import { useBoards } from "@/services/boards/boards.hooks";
import { useBoardModels } from "@/services/board-models/board-models.hooks";
import { useUserLookup } from "@/services/users/users.hooks";
import type { Board } from "@/services/boards/boards.schema";
import { BOARD_STATUS_LABELS } from "@/services/boards/boards.schema";
import { formatDate } from "@/lib/format";
import type { TenantScope } from "@/types/api";

export function BoardsView({
  scope,
  orgSlug,
}: {
  scope: TenantScope;
  orgSlug: string;
}) {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [modelId, setModelId] = React.useState("");

  const { boards, isLoading } = useBoards(scope);
  const { boardModels } = useBoardModels(scope);
  const { nameById } = useUserLookup(scope);

  const rows = boards.filter(
    (board) =>
      (!query || board.serial.toLowerCase().includes(query.toLowerCase())) &&
      (!status || board.status === status) &&
      (!modelId || board.boardModelId === modelId),
  );

  const columns: Column<Board>[] = [
    {
      key: "serial",
      header: "Serial",
      className: "font-mono text-xs font-semibold",
      cell: (board) => (
        <Link
          href={`/app/${orgSlug}/boards/${board.serial}`}
          className="hover:underline"
        >
          {board.serial}
        </Link>
      ),
    },
    {
      key: "model",
      header: "Board model",
      cell: (board) =>
        boardModels.find((model) => model.id === board.boardModelId)?.name ??
        "—",
    },
    {
      key: "status",
      header: "Stage",
      cell: (board) => <BoardStatusBadge status={board.status} />,
    },
    {
      key: "received",
      header: "Received",
      className: "text-xs tabular-nums text-brand-muted",
      cell: (board) => formatDate(board.receivedAt),
    },
    {
      key: "assembler",
      header: "Assembled by",
      className: "text-xs",
      cell: (board) => nameById(board.assembledByUserId),
    },
    {
      key: "runs",
      header: "Runs",
      className: "text-xs tabular-nums",
      cell: (board) => board.testRunCount,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Boards"
        description="Every physical board, tracked by the serial marked on it by the fabricator."
      />

      <Card className="p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <InputField
            label="Serial"
            placeholder="Scan or type a serial"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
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
            label="Stage"
            placeholder="Any stage"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={Object.entries(BOARD_STATUS_LABELS).map(
              ([value, label]) => ({ value, label }),
            )}
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(board) => board.id}
          isLoading={isLoading}
          emptyTitle="No boards match these filters"
        />
      </Card>
    </div>
  );
}
