import { z } from "zod";
import { api } from "@/lib/api-client";
import { USE_MOCKS } from "@/lib/constants";
import { mockResponse, notFound } from "@/lib/mock-transport";
import { mockBoards, mockReceivingScans } from "@/mocks/mock-data";
import type { TenantScope } from "@/types/api";
import {
  boardSchema,
  receivingScanSchema,
  type Board,
  type ReceivingScan,
} from "./boards.schema";

export const boardService = {
  fetchBoards: (
    { organizationId }: TenantScope,
    filters?: { boardModelId?: string; serialBatchId?: string },
  ): Promise<Board[]> => {
    if (!USE_MOCKS)
      return api.get("/boards", z.array(boardSchema), {
        params: { organizationId, ...filters },
      });
    const boards = mockBoards.filter(
      (b) =>
        b.organizationId === organizationId &&
        (!filters?.boardModelId || b.boardModelId === filters.boardModelId) &&
        (!filters?.serialBatchId ||
          b.serialBatchId === filters.serialBatchId),
    );
    return mockResponse(boards);
  },

  fetchBoardBySerial: (
    { organizationId }: TenantScope,
    serial: string,
  ): Promise<Board> => {
    if (!USE_MOCKS)
      return api.get(`/boards/by-serial/${serial}`, boardSchema, {
        params: { organizationId },
      });
    const board = mockBoards.find(
      (b) => b.serial === serial && b.organizationId === organizationId,
    );
    return board ? mockResponse(board) : notFound(`Board ${serial}`);
  },

  /** Receiving reconciliation: scans matched against the issued serial list. */
  fetchReceivingScans: (
    { organizationId }: TenantScope,
    serialBatchId?: string,
  ): Promise<ReceivingScan[]> => {
    if (!USE_MOCKS)
      return api.get("/receiving/scans", z.array(receivingScanSchema), {
        params: { organizationId, serialBatchId },
      });
    const scans = mockReceivingScans.filter(
      (s) =>
        s.organizationId === organizationId &&
        (!serialBatchId || s.serialBatchId === serialBatchId),
    );
    return mockResponse(scans);
  },
};
