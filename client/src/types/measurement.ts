import { z } from "zod";

/**
 * A test point measures one physical quantity. Voltage is the common case, but
 * the model must carry the others without a migration.
 */
export const quantitySchema = z.enum([
  "voltage",
  "current",
  "resistance",
  "frequency",
  "logic",
]);
export type Quantity = z.infer<typeof quantitySchema>;

export const unitSchema = z.enum(["V", "mV", "A", "mA", "ohm", "kohm", "Hz", "kHz", "MHz", "logic"]);
export type Unit = z.infer<typeof unitSchema>;

/** Logic points compare against a level, not a numeric band. */
export const logicLevelSchema = z.enum(["high", "low"]);
export type LogicLevel = z.infer<typeof logicLevelSchema>;

export const toleranceSchema = z.object({
  /** Percentage band around the expected value, e.g. 5 means +/- 5 %. */
  percent: z.number().nullable(),
  /** Absolute band in the point's own unit, used when percent is null. */
  absolute: z.number().nullable(),
});
export type Tolerance = z.infer<typeof toleranceSchema>;

export const QUANTITY_LABELS: Record<Quantity, string> = {
  voltage: "Voltage",
  current: "Current",
  resistance: "Resistance",
  frequency: "Frequency",
  logic: "Logic level",
};

export const QUANTITY_DEFAULT_UNIT: Record<Quantity, Unit> = {
  voltage: "V",
  current: "mA",
  resistance: "kohm",
  frequency: "kHz",
  logic: "logic",
};

export const UNIT_LABELS: Record<Unit, string> = {
  V: "V",
  mV: "mV",
  A: "A",
  mA: "mA",
  ohm: "Ω",
  kohm: "kΩ",
  Hz: "Hz",
  kHz: "kHz",
  MHz: "MHz",
  logic: "",
};

/** Decimal places that read naturally for each unit. */
const UNIT_PRECISION: Record<Unit, number> = {
  V: 2,
  mV: 1,
  A: 3,
  mA: 1,
  ohm: 1,
  kohm: 2,
  Hz: 1,
  kHz: 2,
  MHz: 3,
  logic: 0,
};

/** `2.91 V`, `4.70 kΩ`, `high`. Used in tables, alerts and trace records. */
export function formatMeasurement(
  value: number | null,
  unit: Unit,
  quantity?: Quantity,
): string {
  if (quantity === "logic" || unit === "logic") {
    if (value === null) return "—";
    return value >= 0.5 ? "high" : "low";
  }
  if (value === null) return "—";
  const label = UNIT_LABELS[unit];
  return `${value.toFixed(UNIT_PRECISION[unit])}${label ? ` ${label}` : ""}`;
}

/** Human-readable tolerance band, e.g. `±5 %` or `±0.20 V`. */
export function formatTolerance(tolerance: Tolerance, unit: Unit): string {
  if (tolerance.percent !== null) return `±${tolerance.percent} %`;
  if (tolerance.absolute !== null)
    return `±${tolerance.absolute} ${UNIT_LABELS[unit]}`.trim();
  return "exact";
}

/** Absolute half-width of the accepted band, in the point's own unit. */
export function toleranceBand(
  expectedValue: number,
  tolerance: Tolerance,
): number {
  if (tolerance.absolute !== null) return Math.abs(tolerance.absolute);
  if (tolerance.percent !== null)
    return Math.abs((expectedValue * tolerance.percent) / 100);
  return 0;
}

export function limitsFor(expectedValue: number, tolerance: Tolerance) {
  const band = toleranceBand(expectedValue, tolerance);
  return { min: expectedValue - band, max: expectedValue + band };
}
