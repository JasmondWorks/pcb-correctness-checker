import { z } from "zod";
import { api } from "@/lib/api-client";
import { USE_MOCKS } from "@/lib/constants";
import { mockResponse, notFound } from "@/lib/mock-transport";
import { mockBoardModels } from "@/mocks/mock-data";
import type { TenantScope } from "@/types/api";
import { boardModelSchema, type BoardModel } from "./board-models.schema";

export const boardModelService = {
  fetchBoardModels: ({
    organizationId,
  }: TenantScope): Promise<BoardModel[]> =>
    USE_MOCKS
      ? mockResponse(
          mockBoardModels.filter((m) => m.organizationId === organizationId),
        )
      : api.get("/board-models", z.array(boardModelSchema), {
          params: { organizationId },
        }),

  fetchBoardModel: (
    { organizationId }: TenantScope,
    id: string,
  ): Promise<BoardModel> => {
    if (!USE_MOCKS)
      return api.get(`/board-models/${id}`, boardModelSchema, {
        params: { organizationId },
      });
    const model = mockBoardModels.find(
      (m) => m.id === id && m.organizationId === organizationId,
    );
    return model ? mockResponse(model) : notFound(`Board model ${id}`);
  },

  /**
   * Public, unauthenticated lookup for the enclosure QR code. Returns only the
   * customer-safe spec — never serials, runs, readings or operator names.
   */
  fetchPublicBoardModel: (slug: string): Promise<BoardModel> => {
    if (!USE_MOCKS) return api.get(`/public/models/${slug}`, boardModelSchema);
    const model = mockBoardModels.find((m) => m.slug === slug);
    return model ? mockResponse(model) : notFound(`Model "${slug}"`);
  },
};
