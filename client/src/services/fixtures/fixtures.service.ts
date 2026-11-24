import { z } from "zod";
import { api } from "@/lib/api-client";
import { USE_MOCKS } from "@/lib/constants";
import { mockResponse, notFound } from "@/lib/mock-transport";
import { mockFixtures } from "@/mocks/mock-data";
import type { TenantScope } from "@/types/api";
import { fixtureSchema, type Fixture } from "./fixtures.schema";

export const fixtureService = {
  fetchFixtures: ({ organizationId }: TenantScope): Promise<Fixture[]> =>
    USE_MOCKS
      ? mockResponse(
          mockFixtures.filter((f) => f.organizationId === organizationId),
        )
      : api.get("/fixtures", z.array(fixtureSchema), {
          params: { organizationId },
        }),

  fetchFixture: (
    { organizationId }: TenantScope,
    id: string,
  ): Promise<Fixture> => {
    if (!USE_MOCKS)
      return api.get(`/fixtures/${id}`, fixtureSchema, {
        params: { organizationId },
      });
    const fixture = mockFixtures.find(
      (f) => f.id === id && f.organizationId === organizationId,
    );
    return fixture ? mockResponse(fixture) : notFound(`Fixture ${id}`);
  },
};
