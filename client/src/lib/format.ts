/**
 * All timestamps render through these helpers with an explicit locale and time
 * zone. Leaving it to the runtime's default makes the server and client
 * disagree and trips a hydration mismatch.
 */
const DATE_TIME = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

const DATE_ONLY = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDateTime(iso: string | null) {
  if (!iso) return "—";
  return DATE_TIME.format(new Date(iso));
}

export function formatDate(iso: string | null) {
  if (!iso) return "—";
  return DATE_ONLY.format(new Date(iso));
}

export function formatDuration(ms: number | null) {
  if (ms === null) return "—";
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)} s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes} min ${Math.round(seconds % 60)} s`;
}

export function formatPercent(value: number, digits = 0) {
  return `${value.toFixed(digits)} %`;
}
