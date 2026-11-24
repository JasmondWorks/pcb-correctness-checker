import { MOCK_LATENCY_MS } from "./constants";
import type { Paginated } from "@/types/api";

/**
 * Stand-in for the network while `USE_MOCKS` is on. Keeping the small delay
 * means loading states are real in development instead of appearing only in
 * production.
 */
export function mockResponse<T>(data: T, latency = MOCK_LATENCY_MS): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), latency);
  });
}

export function notFound(what: string): never {
  throw new Error(`${what} not found`);
}

export function paginate<T>(items: T[], page = 0, size = 50): Paginated<T> {
  const start = page * size;
  return {
    data: items.slice(start, start + size),
    page,
    size,
    totalElements: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / size)),
  };
}
