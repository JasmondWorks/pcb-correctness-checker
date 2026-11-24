import { api } from "@/lib/api-client";
import { USE_MOCKS } from "@/lib/constants";
import { mockResponse, notFound } from "@/lib/mock-transport";
import { mockOrganizations } from "@/mocks/mock-data";
import {
  organizationSchema,
  type Organization,
} from "./organizations.schema";
import { z } from "zod";

export const organizationService = {
  fetchOrganizations: (): Promise<Organization[]> =>
    USE_MOCKS
      ? mockResponse(mockOrganizations)
      : api.get("/organizations", z.array(organizationSchema)),

  fetchOrganizationBySlug: (slug: string): Promise<Organization> => {
    if (!USE_MOCKS) return api.get(`/organizations/${slug}`, organizationSchema);
    const org = mockOrganizations.find((o) => o.slug === slug);
    return org ? mockResponse(org) : notFound(`Organization "${slug}"`);
  },
};
