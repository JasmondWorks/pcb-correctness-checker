/**
 * THE single mock data module.
 *
 * Everything the UI shows today comes from here. Only files under
 * `src/services/*` are allowed to import it: when the Express/Prisma backend in
 * `server/` lands, each service swaps its body for an `api.*` call and every
 * schema, hook, view and component stays exactly as it is.
 *
 * Shape rules this data obeys on purpose:
 *  - every tenant-owned record carries `organizationId`
 *  - test point IDs are TP1..TPn, sequential, never reused
 *  - readings keep raw samples, not just a verdict
 */
import type { Organization } from "@/services/organizations/organizations.schema";
import type { User } from "@/services/users/users.schema";
import type { BoardModel } from "@/services/board-models/board-models.schema";
import type {
  BenchmarkProfile,
  TestPoint,
} from "@/services/benchmarks/benchmarks.schema";
import type { SerialBatch } from "@/services/serial-batches/serial-batches.schema";
import type { Board, ReceivingScan } from "@/services/boards/boards.schema";
import type { Fixture } from "@/services/fixtures/fixtures.schema";
import type {
  Reading,
  TestRun,
  Verdict,
} from "@/services/test-runs/test-runs.schema";
import { limitsFor } from "@/types/measurement";

/* ------------------------------------------------------------------ *
 * Deterministic helpers — the same mock data on every reload.
 * ------------------------------------------------------------------ */

function makeRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

/** Project "today" so timestamps always look recent in the UI. */
const NOW = new Date("2026-11-24T09:00:00.000Z");

function daysAgo(days: number, hours = 0, minutes = 0) {
  const d = new Date(NOW);
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(9 + hours, minutes, 0, 0);
  return d.toISOString();
}

const CREATED = daysAgo(180);

/* ------------------------------------------------------------------ *
 * Organizations — the tenant root.
 * ------------------------------------------------------------------ */

export const mockOrganizations: Organization[] = [
  {
    id: "org_northforge",
    slug: "northforge",
    name: "NorthForge Electronics",
    legalName: "NorthForge Electronics Ltd.",
    country: "Nigeria",
    initials: "NF",
    deviceTokenLast4: "7K2Q",
    deviceTokenRotatedAt: daysAgo(41),
    createdAt: CREATED,
    updatedAt: daysAgo(2),
  },
  {
    id: "org_helio",
    slug: "helio-instruments",
    name: "Helio Instruments",
    legalName: "Helio Instruments B.V.",
    country: "Netherlands",
    initials: "HI",
    deviceTokenLast4: "P83M",
    deviceTokenRotatedAt: daysAgo(12),
    createdAt: daysAgo(96),
    updatedAt: daysAgo(5),
  },
];

const NF = mockOrganizations[0].id;
const HI = mockOrganizations[1].id;

/* ------------------------------------------------------------------ *
 * Users — operators, assemblers, a quality engineer, admins.
 * ------------------------------------------------------------------ */

export const mockUsers: User[] = [
  {
    id: "usr_amaka",
    organizationId: NF,
    email: "amaka.obi@northforge.example",
    firstName: "Amaka",
    lastName: "Obi",
    initials: "AO",
    role: "admin",
    isActive: true,
    lastActiveAt: daysAgo(0, 1),
    createdAt: CREATED,
    updatedAt: daysAgo(0, 1),
  },
  {
    id: "usr_tunde",
    organizationId: NF,
    email: "tunde.bello@northforge.example",
    firstName: "Tunde",
    lastName: "Bello",
    initials: "TB",
    role: "quality_engineer",
    isActive: true,
    lastActiveAt: daysAgo(0, 2),
    createdAt: CREATED,
    updatedAt: daysAgo(0, 2),
  },
  {
    id: "usr_grace",
    organizationId: NF,
    email: "grace.eze@northforge.example",
    firstName: "Grace",
    lastName: "Eze",
    initials: "GE",
    role: "operator",
    isActive: true,
    lastActiveAt: daysAgo(0, 3),
    createdAt: daysAgo(140),
    updatedAt: daysAgo(0, 3),
  },
  {
    id: "usr_femi",
    organizationId: NF,
    email: "femi.adeyemi@northforge.example",
    firstName: "Femi",
    lastName: "Adeyemi",
    initials: "FA",
    role: "operator",
    isActive: true,
    lastActiveAt: daysAgo(1, 4),
    createdAt: daysAgo(132),
    updatedAt: daysAgo(1, 4),
  },
  {
    id: "usr_ifeoma",
    organizationId: NF,
    email: "ifeoma.nwosu@northforge.example",
    firstName: "Ifeoma",
    lastName: "Nwosu",
    initials: "IN",
    role: "assembler",
    isActive: true,
    lastActiveAt: daysAgo(0, 2, 30),
    createdAt: daysAgo(120),
    updatedAt: daysAgo(0, 2, 30),
  },
  {
    id: "usr_pieter",
    organizationId: HI,
    email: "pieter.vos@helio.example",
    firstName: "Pieter",
    lastName: "Vos",
    initials: "PV",
    role: "admin",
    isActive: true,
    lastActiveAt: daysAgo(3),
    createdAt: daysAgo(96),
    updatedAt: daysAgo(3),
  },
];

/* NorthForge staff used when generating runs. */
const OPERATORS = ["usr_grace", "usr_femi"];
const ASSEMBLERS = ["usr_ifeoma", "usr_grace"];

/* ------------------------------------------------------------------ *
 * Board models.
 * ------------------------------------------------------------------ */

export const mockBoardModels: BoardModel[] = [
  {
    id: "bm_sense_hub_a",
    organizationId: NF,
    slug: "sense-hub-a",
    name: "Sense Hub A",
    code: "NF-SNS-A",
    revision: "Rev C",
    description:
      "Four-channel environmental sensor hub with RTC and SPI sensor bus.",
    status: "active",
    layerCount: 4,
    widthMm: 80,
    heightMm: 55,
    topImageUrl: "/board-images/sense-hub-a-top.svg",
    bottomImageUrl: "/board-images/sense-hub-a-bottom.svg",
    designTool: "kicad",
    fabricator: "Shenzhen JLC",
    publicSpec: {
      headline: "Sense Hub A",
      summary:
        "A four-channel sensor hub for temperature, humidity, pressure and light, with a battery-backed real-time clock.",
      highlights: [
        "Four sensor channels on one SPI bus",
        "Battery-backed real-time clock",
        "5 V input, regulated 3.3 V and 1.8 V rails",
        "Every unit electrically tested before it ships",
      ],
      specs: [
        { label: "Input voltage", value: "5 V DC" },
        { label: "Sensor channels", value: "4" },
        { label: "Interface", value: "SPI, 8 MHz" },
        { label: "Board size", value: "80 × 55 mm" },
        { label: "Operating range", value: "-10 to 60 °C" },
      ],
      datasheetUrl: null,
    },
    createdAt: daysAgo(170),
    updatedAt: daysAgo(9),
  },
  {
    id: "bm_power_stage_b",
    organizationId: NF,
    slug: "power-stage-b",
    name: "Power Stage B",
    code: "NF-PWR-B",
    revision: "Rev B",
    description:
      "24 V isolated half-bridge power stage with current sense and fault flag.",
    status: "active",
    layerCount: 6,
    widthMm: 100,
    heightMm: 70,
    topImageUrl: "/board-images/power-stage-b-top.svg",
    bottomImageUrl: "/board-images/power-stage-b-bottom.svg",
    designTool: "altium",
    fabricator: "Shenzhen JLC",
    publicSpec: {
      headline: "Power Stage B",
      summary:
        "An isolated 24 V half-bridge power stage with built-in current sensing and a fault output.",
      highlights: [
        "24 V input, isolated gate drive",
        "Current sensing on board",
        "Fault flag output",
        "100 kHz switching",
      ],
      specs: [
        { label: "Input voltage", value: "24 V DC" },
        { label: "Continuous current", value: "0.85 A" },
        { label: "Switching frequency", value: "100 kHz" },
        { label: "Isolation", value: "> 1 MΩ" },
        { label: "Board size", value: "100 × 70 mm" },
      ],
      datasheetUrl: null,
    },
    createdAt: daysAgo(150),
    updatedAt: daysAgo(14),
  },
  {
    id: "bm_meter_panel",
    organizationId: HI,
    slug: "meter-front-panel",
    name: "Bench Meter Front Panel",
    code: "HI-MFP-1",
    revision: "Rev A",
    description:
      "Front panel board for the Helio bench meter: display driver, encoder and keypad.",
    status: "pilot",
    layerCount: 2,
    widthMm: 120,
    heightMm: 45,
    topImageUrl: null,
    bottomImageUrl: null,
    designTool: "kicad",
    fabricator: "PCBWay",
    publicSpec: {
      headline: "Bench Meter Front Panel",
      summary:
        "The display and control board for the Helio bench meter, with a rotary encoder and a sealed keypad.",
      highlights: [
        "Backlit segment display",
        "Sealed keypad",
        "Rotary encoder with detents",
      ],
      specs: [
        { label: "Supply", value: "5 V DC" },
        { label: "Board size", value: "120 × 45 mm" },
        { label: "Keys", value: "8" },
      ],
      datasheetUrl: null,
    },
    createdAt: daysAgo(60),
    updatedAt: daysAgo(6),
  },
];

/* ------------------------------------------------------------------ *
 * Benchmark profiles — 12 test points each, TP1..TP12.
 * ------------------------------------------------------------------ */

type PointSeed = Omit<TestPoint, "id" | "tpId" | "sequence">;

function buildTestPoints(profileKey: string, seeds: PointSeed[]): TestPoint[] {
  return seeds.map((seed, index) => ({
    ...seed,
    id: `tp_${profileKey}_${index + 1}`,
    tpId: `TP${index + 1}`,
    sequence: index + 1,
  }));
}

const senseHubPoints = buildTestPoints("sense_a_v3", [
  {
    name: "5 V input rail",
    net: "+5V0",
    side: "top",
    xPct: 12,
    yPct: 18,
    quantity: "voltage",
    unit: "V",
    expectedValue: 5,
    expectedLogic: null,
    tolerance: { percent: 5, absolute: null },
    notes: "Measured after the input fuse.",
  },
  {
    name: "3V3 rail",
    net: "+3V3",
    side: "top",
    xPct: 28,
    yPct: 14,
    quantity: "voltage",
    unit: "V",
    expectedValue: 3.3,
    expectedLogic: null,
    tolerance: { percent: 3, absolute: null },
    notes: null,
  },
  {
    name: "1V8 core rail",
    net: "+1V8",
    side: "top",
    xPct: 44,
    yPct: 17,
    quantity: "voltage",
    unit: "V",
    expectedValue: 1.8,
    expectedLogic: null,
    tolerance: { percent: 3, absolute: null },
    notes: null,
  },
  {
    name: "ADC reference",
    net: "VREF",
    side: "top",
    xPct: 60,
    yPct: 22,
    quantity: "voltage",
    unit: "V",
    expectedValue: 2.5,
    expectedLogic: null,
    tolerance: { percent: null, absolute: 0.02 },
    notes: "Tight band: this sets all sensor accuracy.",
  },
  {
    name: "MCU supply current",
    net: "+3V3_MCU",
    side: "top",
    xPct: 72,
    yPct: 34,
    quantity: "current",
    unit: "mA",
    expectedValue: 42,
    expectedLogic: null,
    tolerance: { percent: 15, absolute: null },
    notes: "Idle, radio off.",
  },
  {
    name: "Pull-up network R7",
    net: "SDA_PU",
    side: "top",
    xPct: 84,
    yPct: 48,
    quantity: "resistance",
    unit: "kohm",
    expectedValue: 4.7,
    expectedLogic: null,
    tolerance: { percent: 5, absolute: null },
    notes: null,
  },
  {
    name: "Thermistor divider",
    net: "NTC_SENSE",
    side: "top",
    xPct: 66,
    yPct: 62,
    quantity: "voltage",
    unit: "V",
    expectedValue: 1.25,
    expectedLogic: null,
    tolerance: { percent: 8, absolute: null },
    notes: null,
  },
  {
    name: "RTC crystal",
    net: "RTC_CLK",
    side: "top",
    xPct: 48,
    yPct: 70,
    quantity: "frequency",
    unit: "kHz",
    expectedValue: 32.77,
    expectedLogic: null,
    tolerance: { percent: 1, absolute: null },
    notes: "32.768 kHz watch crystal.",
  },
  {
    name: "SPI clock",
    net: "SPI_SCK",
    side: "top",
    xPct: 32,
    yPct: 58,
    quantity: "frequency",
    unit: "MHz",
    expectedValue: 8,
    expectedLogic: null,
    tolerance: { percent: 2, absolute: null },
    notes: null,
  },
  {
    name: "Reset line",
    net: "nRESET",
    side: "top",
    xPct: 18,
    yPct: 46,
    quantity: "logic",
    unit: "logic",
    expectedValue: null,
    expectedLogic: "high",
    tolerance: { percent: null, absolute: null },
    notes: "Must idle high.",
  },
  {
    name: "Boot select",
    net: "BOOT0",
    side: "top",
    xPct: 22,
    yPct: 76,
    quantity: "logic",
    unit: "logic",
    expectedValue: null,
    expectedLogic: "low",
    tolerance: { percent: null, absolute: null },
    notes: null,
  },
  {
    name: "Sensor bias (underside)",
    net: "SNS_BIAS",
    side: "bottom",
    xPct: 38,
    yPct: 40,
    quantity: "voltage",
    unit: "V",
    expectedValue: 0.9,
    expectedLogic: null,
    tolerance: { percent: 5, absolute: null },
    notes: "Pad is on the bottom side.",
  },
]);

const powerStagePoints = buildTestPoints("power_b_v2", [
  {
    name: "24 V input",
    net: "VIN",
    side: "top",
    xPct: 10,
    yPct: 22,
    quantity: "voltage",
    unit: "V",
    expectedValue: 24,
    expectedLogic: null,
    tolerance: { percent: 5, absolute: null },
    notes: null,
  },
  {
    name: "Gate drive rail",
    net: "+12V_GD",
    side: "top",
    xPct: 24,
    yPct: 16,
    quantity: "voltage",
    unit: "V",
    expectedValue: 12,
    expectedLogic: null,
    tolerance: { percent: 5, absolute: null },
    notes: null,
  },
  {
    name: "5 V auxiliary rail",
    net: "+5V0_AUX",
    side: "top",
    xPct: 38,
    yPct: 20,
    quantity: "voltage",
    unit: "V",
    expectedValue: 5,
    expectedLogic: null,
    tolerance: { percent: 4, absolute: null },
    notes: null,
  },
  {
    name: "3V3 logic rail",
    net: "+3V3",
    side: "top",
    xPct: 52,
    yPct: 16,
    quantity: "voltage",
    unit: "V",
    expectedValue: 3.3,
    expectedLogic: null,
    tolerance: { percent: 3, absolute: null },
    notes: null,
  },
  {
    name: "Current sense output",
    net: "ISENSE_OUT",
    side: "top",
    xPct: 68,
    yPct: 30,
    quantity: "voltage",
    unit: "V",
    expectedValue: 1.65,
    expectedLogic: null,
    tolerance: { percent: 5, absolute: null },
    notes: "Mid-scale at zero current.",
  },
  {
    name: "Load current",
    net: "ILOAD",
    side: "top",
    xPct: 80,
    yPct: 44,
    quantity: "current",
    unit: "mA",
    expectedValue: 850,
    expectedLogic: null,
    tolerance: { percent: 10, absolute: null },
    notes: "Into the test load.",
  },
  {
    name: "Snubber resistor",
    net: "SNUB_R",
    side: "top",
    xPct: 72,
    yPct: 62,
    quantity: "resistance",
    unit: "ohm",
    expectedValue: 50,
    expectedLogic: null,
    tolerance: { percent: 2, absolute: null },
    notes: null,
  },
  {
    name: "Switching node",
    net: "SW",
    side: "top",
    xPct: 56,
    yPct: 54,
    quantity: "frequency",
    unit: "kHz",
    expectedValue: 100,
    expectedLogic: null,
    tolerance: { percent: 2, absolute: null },
    notes: null,
  },
  {
    name: "Fault flag",
    net: "nFAULT",
    side: "top",
    xPct: 40,
    yPct: 68,
    quantity: "logic",
    unit: "logic",
    expectedValue: null,
    expectedLogic: "high",
    tolerance: { percent: null, absolute: null },
    notes: "Active low, so it should read high when healthy.",
  },
  {
    name: "Enable input",
    net: "EN",
    side: "top",
    xPct: 26,
    yPct: 58,
    quantity: "logic",
    unit: "logic",
    expectedValue: null,
    expectedLogic: "high",
    tolerance: { percent: null, absolute: null },
    notes: null,
  },
  {
    name: "Isolation barrier",
    net: "ISO_GND",
    side: "top",
    xPct: 14,
    yPct: 76,
    quantity: "resistance",
    unit: "kohm",
    expectedValue: 1200,
    expectedLogic: null,
    tolerance: { percent: 20, absolute: null },
    notes: "Primary to secondary, must stay high.",
  },
  {
    name: "NTC bias (underside)",
    net: "NTC_BIAS",
    side: "bottom",
    xPct: 46,
    yPct: 44,
    quantity: "voltage",
    unit: "V",
    expectedValue: 2.5,
    expectedLogic: null,
    tolerance: { percent: 6, absolute: null },
    notes: null,
  },
]);

export const mockBenchmarkProfiles: BenchmarkProfile[] = [
  {
    id: "bp_sense_a_v3",
    organizationId: NF,
    boardModelId: "bm_sense_hub_a",
    version: 3,
    status: "published",
    notes:
      "Tightened the ADC reference band to ±20 mV after the Rev C reference swap. TP1-TP12 unchanged.",
    publishedAt: daysAgo(30),
    publishedByUserId: "usr_tunde",
    testPoints: senseHubPoints,
    createdAt: daysAgo(32),
    updatedAt: daysAgo(30),
  },
  {
    id: "bp_power_b_v2",
    organizationId: NF,
    boardModelId: "bm_power_stage_b",
    version: 2,
    status: "published",
    notes:
      "Added the isolation barrier check at TP11 and the underside NTC bias at TP12.",
    publishedAt: daysAgo(21),
    publishedByUserId: "usr_tunde",
    testPoints: powerStagePoints,
    createdAt: daysAgo(24),
    updatedAt: daysAgo(21),
  },
];

/* ------------------------------------------------------------------ *
 * Serial batches — one CSV of serials per order sent to the fabricator.
 * ------------------------------------------------------------------ */

export const mockSerialBatches: SerialBatch[] = [
  {
    id: "sb_sns_2609",
    organizationId: NF,
    batchCode: "BATCH-2609-SNS",
    boardModelId: "bm_sense_hub_a",
    serialPrefix: "NF-SNSA-26",
    quantity: 18,
    status: "received",
    fabricator: "Shenzhen JLC",
    poNumber: "PO-4471",
    csvFileName: "BATCH-2609-SNS-serials.csv",
    markingMethod: "laser_qr",
    issuedAt: daysAgo(48),
    issuedByUserId: "usr_amaka",
    receivedAt: daysAgo(16),
    reconciliation: {
      expected: 18,
      scanned: 18,
      matched: 17,
      missing: 1,
      duplicate: 1,
      unexpected: 1,
    },
    createdAt: daysAgo(48),
    updatedAt: daysAgo(16),
  },
  {
    id: "sb_pwr_2614",
    organizationId: NF,
    batchCode: "BATCH-2614-PWR",
    boardModelId: "bm_power_stage_b",
    serialPrefix: "NF-PWRB-26",
    quantity: 16,
    status: "partially_received",
    fabricator: "Shenzhen JLC",
    poNumber: "PO-4488",
    csvFileName: "BATCH-2614-PWR-serials.csv",
    markingMethod: "laser_qr",
    issuedAt: daysAgo(33),
    issuedByUserId: "usr_amaka",
    receivedAt: daysAgo(8),
    reconciliation: {
      expected: 16,
      scanned: 14,
      matched: 14,
      missing: 2,
      duplicate: 0,
      unexpected: 0,
    },
    createdAt: daysAgo(33),
    updatedAt: daysAgo(8),
  },
  {
    id: "sb_mfp_1102",
    organizationId: HI,
    batchCode: "BATCH-1102-MFP",
    boardModelId: "bm_meter_panel",
    serialPrefix: "HI-MFP-26",
    quantity: 6,
    status: "sent_to_fabricator",
    fabricator: "PCBWay",
    poNumber: "PO-0091",
    csvFileName: "BATCH-1102-MFP-serials.csv",
    markingMethod: "printed_barcode",
    issuedAt: daysAgo(11),
    issuedByUserId: "usr_pieter",
    receivedAt: null,
    reconciliation: {
      expected: 6,
      scanned: 0,
      matched: 0,
      missing: 6,
      duplicate: 0,
      unexpected: 0,
    },
    createdAt: daysAgo(11),
    updatedAt: daysAgo(11),
  },
];

/* ------------------------------------------------------------------ *
 * Boards — 40 physical boards across the three batches.
 * ------------------------------------------------------------------ */

type BoardSeed = {
  batchId: string;
  modelId: string;
  prefix: string;
  count: number;
  organizationId: string;
  startIndex: number;
};

const boardSeeds: BoardSeed[] = [
  {
    batchId: "sb_sns_2609",
    modelId: "bm_sense_hub_a",
    prefix: "NF-SNSA-26",
    count: 18,
    organizationId: NF,
    startIndex: 1,
  },
  {
    batchId: "sb_pwr_2614",
    modelId: "bm_power_stage_b",
    prefix: "NF-PWRB-26",
    count: 16,
    organizationId: NF,
    startIndex: 1,
  },
  {
    batchId: "sb_mfp_1102",
    modelId: "bm_meter_panel",
    prefix: "HI-MFP-26",
    count: 6,
    organizationId: HI,
    startIndex: 1,
  },
];

export function serialFor(prefix: string, index: number) {
  return `${prefix}-${String(index).padStart(4, "0")}`;
}

function buildBoards(): Board[] {
  const rand = makeRandom(20261124);
  const boards: Board[] = [];

  for (const seed of boardSeeds) {
    for (let i = 0; i < seed.count; i += 1) {
      const index = seed.startIndex + i;
      const serial = serialFor(seed.prefix, index);
      const isHelio = seed.organizationId === HI;

      /* Helio's batch is still at the fabricator: serials issued, nothing back. */
      if (isHelio) {
        boards.push({
          id: `brd_${serial}`,
          organizationId: seed.organizationId,
          serial,
          boardModelId: seed.modelId,
          serialBatchId: seed.batchId,
          status: "issued",
          receivedAt: null,
          scannedByUserId: null,
          assembledAt: null,
          assembledByUserId: null,
          lastTestRunId: null,
          testRunCount: 0,
          notes: null,
          createdAt: daysAgo(11),
          updatedAt: daysAgo(11),
        });
        continue;
      }

      const roll = rand();
      const isSense = seed.modelId === "bm_sense_hub_a";
      const receivedDay = isSense ? 16 : 8;

      let status: Board["status"];
      if (roll < 0.06) status = "received";
      else if (roll < 0.2) status = "assembled";
      else if (roll < 0.82) status = "passed";
      else if (roll < 0.94) status = "failed";
      else status = "quarantined";

      /* The two serials that never came back from the fabricator. */
      const neverReceived =
        serial === serialFor("NF-SNSA-26", 13) ||
        serial === serialFor("NF-PWRB-26", 15) ||
        serial === serialFor("NF-PWRB-26", 16);
      if (neverReceived) status = "issued";

      const assembled = status !== "issued" && status !== "received";
      const tested = status === "passed" || status === "failed" || status === "quarantined";

      boards.push({
        id: `brd_${serial}`,
        organizationId: seed.organizationId,
        serial,
        boardModelId: seed.modelId,
        serialBatchId: seed.batchId,
        status,
        receivedAt: status === "issued" ? null : daysAgo(receivedDay),
        scannedByUserId: status === "issued" ? null : "usr_grace",
        assembledAt: assembled ? daysAgo(receivedDay - 4, i % 6) : null,
        assembledByUserId: assembled
          ? ASSEMBLERS[i % ASSEMBLERS.length]
          : null,
        lastTestRunId: null,
        testRunCount: tested ? (roll > 0.9 ? 2 : 1) : 0,
        notes:
          status === "quarantined"
            ? "Held for rework: see the failed points on the last run."
            : null,
        createdAt: daysAgo(receivedDay + 20),
        updatedAt: daysAgo(Math.max(0, receivedDay - 6)),
      });
    }
  }

  return boards;
}

export const mockBoards: Board[] = buildBoards();

/* ------------------------------------------------------------------ *
 * Receiving scans — what reconciliation flags at goods-in.
 * ------------------------------------------------------------------ */

function buildReceivingScans(): ReceivingScan[] {
  const scans: ReceivingScan[] = [];
  let n = 0;

  for (const board of mockBoards) {
    if (board.organizationId !== NF) continue;
    const matched = board.status !== "issued";
    n += 1;
    scans.push({
      id: `scn_${n}`,
      organizationId: board.organizationId,
      serialBatchId: board.serialBatchId,
      serial: board.serial,
      outcome: matched ? "matched" : "missing",
      scannedAt: matched ? board.receivedAt : null,
      scannedByUserId: matched ? board.scannedByUserId : null,
    });
  }

  /* One board scanned twice, and one serial that was never issued. */
  scans.push({
    id: "scn_dup",
    organizationId: NF,
    serialBatchId: "sb_sns_2609",
    serial: serialFor("NF-SNSA-26", 4),
    outcome: "duplicate",
    scannedAt: daysAgo(16, 1, 12),
    scannedByUserId: "usr_grace",
  });
  scans.push({
    id: "scn_unexpected",
    organizationId: NF,
    serialBatchId: "sb_sns_2609",
    serial: "NF-SNSA-26-0099",
    outcome: "unexpected",
    scannedAt: daysAgo(16, 1, 20),
    scannedByUserId: "usr_grace",
  });

  return scans;
}

export const mockReceivingScans: ReceivingScan[] = buildReceivingScans();

/* ------------------------------------------------------------------ *
 * Fixtures — bed-of-nails rigs, each with its own ESP32.
 * ------------------------------------------------------------------ */

export const mockFixtures: Fixture[] = [
  {
    id: "fx_01",
    organizationId: NF,
    fixtureCode: "FIX-01",
    name: "Sense Hub bed-of-nails #1",
    location: "Lagos · Test bay A",
    status: "testing",
    boardModelIds: ["bm_sense_hub_a"],
    probeCount: 12,
    espSerial: "ESP32-24A1B9",
    firmwareVersion: "1.4.2",
    deviceTokenLast4: "7K2Q",
    lastSeenAt: daysAgo(0, 0, 1),
    currentBoardSerial: serialFor("NF-SNSA-26", 11),
    runsToday: 9,
    probeWearPct: 34,
    createdAt: daysAgo(120),
    updatedAt: daysAgo(0),
  },
  {
    id: "fx_02",
    organizationId: NF,
    fixtureCode: "FIX-02",
    name: "Sense Hub bed-of-nails #2",
    location: "Lagos · Test bay A",
    status: "online",
    boardModelIds: ["bm_sense_hub_a"],
    probeCount: 12,
    espSerial: "ESP32-24C7F0",
    firmwareVersion: "1.4.2",
    deviceTokenLast4: "7K2Q",
    lastSeenAt: daysAgo(0, 0, 3),
    currentBoardSerial: null,
    runsToday: 6,
    probeWearPct: 12,
    createdAt: daysAgo(95),
    updatedAt: daysAgo(0),
  },
  {
    id: "fx_03",
    organizationId: NF,
    fixtureCode: "FIX-03",
    name: "Power Stage bed-of-nails",
    location: "Lagos · Test bay B",
    status: "online",
    boardModelIds: ["bm_power_stage_b"],
    probeCount: 12,
    espSerial: "ESP32-25D402",
    firmwareVersion: "1.5.0",
    deviceTokenLast4: "7K2Q",
    lastSeenAt: daysAgo(0, 0, 8),
    currentBoardSerial: null,
    runsToday: 4,
    probeWearPct: 58,
    createdAt: daysAgo(70),
    updatedAt: daysAgo(0),
  },
  {
    id: "fx_04",
    organizationId: HI,
    fixtureCode: "FIX-01",
    name: "Front panel bed-of-nails",
    location: "Eindhoven · Pilot line",
    status: "maintenance",
    boardModelIds: ["bm_meter_panel"],
    probeCount: 10,
    espSerial: "ESP32-26F118",
    firmwareVersion: "1.3.9",
    deviceTokenLast4: "P83M",
    lastSeenAt: daysAgo(4),
    currentBoardSerial: null,
    runsToday: 0,
    probeWearPct: 5,
    createdAt: daysAgo(55),
    updatedAt: daysAgo(4),
  },
];

/* ------------------------------------------------------------------ *
 * Test runs — 25 runs with full raw readings.
 * ------------------------------------------------------------------ */

function readingFromPoint(
  point: TestPoint,
  rand: () => number,
  forceFail: boolean,
  pending: boolean,
  sampledAt: string | null,
): Reading {
  const base = {
    id: `rd_${point.id}`,
    testPointId: point.id,
    tpId: point.tpId,
    sequence: point.sequence,
    name: point.name,
    net: point.net,
    side: point.side,
    xPct: point.xPct,
    yPct: point.yPct,
    quantity: point.quantity,
    unit: point.unit,
    expectedValue: point.expectedValue,
    expectedLogic: point.expectedLogic,
    tolerance: point.tolerance,
  };

  if (pending) {
    return {
      ...base,
      measuredValue: null,
      measuredLogic: null,
      deviation: null,
      deviationPct: null,
      verdict: "pending" as Verdict,
      rawSamples: [],
      sampledAt: null,
    };
  }

  if (point.quantity === "logic") {
    const expected = point.expectedLogic ?? "high";
    const measured = forceFail
      ? expected === "high"
        ? "low"
        : "high"
      : expected;
    const level = measured === "high" ? 1 : 0;
    return {
      ...base,
      measuredValue: level,
      measuredLogic: measured,
      deviation: null,
      deviationPct: null,
      verdict: forceFail ? "fail" : "pass",
      rawSamples: [level, level, level],
      sampledAt,
    };
  }

  const expected = point.expectedValue ?? 0;
  const { max } = limitsFor(expected, point.tolerance);
  const band = Math.max(max - expected, Math.abs(expected) * 0.01);

  /* In tolerance: comfortably inside the band. Out: clearly outside it. */
  const offset = forceFail
    ? band * (1.8 + rand() * 1.6) * (rand() > 0.5 ? 1 : -1)
    : band * (rand() * 1.1 - 0.55);

  const measured = expected + offset;
  const samples = Array.from({ length: 5 }, () =>
    Number((measured + band * (rand() * 0.12 - 0.06)).toFixed(4)),
  );

  return {
    ...base,
    measuredValue: Number(measured.toFixed(4)),
    measuredLogic: null,
    deviation: Number(offset.toFixed(4)),
    deviationPct: expected === 0 ? null : Number(((offset / expected) * 100).toFixed(2)),
    verdict: forceFail ? "fail" : "pass",
    rawSamples: samples,
    sampledAt,
  };
}

function buildTestRuns(): TestRun[] {
  const rand = makeRandom(987654321);
  const runs: TestRun[] = [];

  const profileByModel: Record<string, BenchmarkProfile> = {
    bm_sense_hub_a: mockBenchmarkProfiles[0],
    bm_power_stage_b: mockBenchmarkProfiles[1],
  };

  const testable = mockBoards.filter(
    (b) =>
      b.organizationId === NF &&
      (b.status === "passed" || b.status === "failed" || b.status === "quarantined"),
  );

  const TOTAL_RUNS = 25;

  for (let i = 0; i < TOTAL_RUNS; i += 1) {
    const board = testable[i % testable.length];
    const profile = profileByModel[board.boardModelId];
    const fixture =
      board.boardModelId === "bm_sense_hub_a"
        ? mockFixtures[i % 2]
        : mockFixtures[2];

    const dayOffset = Math.max(0, 11 - Math.floor(i / 2.4));
    const startedAt = daysAgo(dayOffset, (i % 7) + 1, (i * 13) % 60);
    const isRunning = i === 0;
    const boardFails = board.status !== "passed";

    /* A failing board fails one to three specific points, by TP ID. */
    const failingCount = boardFails ? 1 + Math.floor(rand() * 3) : 0;
    const failingIds = new Set<string>();
    while (failingIds.size < failingCount) {
      failingIds.add(
        profile.testPoints[Math.floor(rand() * profile.testPoints.length)].tpId,
      );
    }

    /* The live run has only measured the first seven points so far. */
    const measuredUpTo = isRunning ? 7 : profile.testPoints.length;

    const readings = profile.testPoints.map((point) => {
      const pending = point.sequence > measuredUpTo;
      const sampledAt = pending
        ? null
        : new Date(
            new Date(startedAt).getTime() + point.sequence * 900,
          ).toISOString();
      return {
        ...readingFromPoint(
          point,
          rand,
          failingIds.has(point.tpId) && !pending,
          pending,
          sampledAt,
        ),
        id: `rd_run${i + 1}_${point.tpId}`,
      };
    });

    const passed = readings.filter((r) => r.verdict === "pass").length;
    const failed = readings.filter((r) => r.verdict === "fail").length;
    const pendingCount = readings.filter((r) => r.verdict === "pending").length;

    const durationMs = 14_000 + Math.floor(rand() * 9_000);

    runs.push({
      id: `run_${String(i + 1).padStart(3, "0")}`,
      organizationId: NF,
      runCode: `RUN-${String(2600 + i).padStart(4, "0")}`,
      boardId: board.id,
      boardSerial: board.serial,
      boardModelId: board.boardModelId,
      benchmarkProfileId: profile.id,
      benchmarkVersion: profile.version,
      fixtureId: fixture.id,
      fixtureCode: fixture.fixtureCode,
      operatorUserId: OPERATORS[i % OPERATORS.length],
      assemblerUserId:
        board.assembledByUserId ?? ASSEMBLERS[i % ASSEMBLERS.length],
      status: isRunning ? "running" : failed > 0 ? "failed" : "passed",
      startedAt,
      completedAt: isRunning
        ? null
        : new Date(new Date(startedAt).getTime() + durationMs).toISOString(),
      durationMs: isRunning ? null : durationMs,
      firmwareVersion: fixture.firmwareVersion,
      ambientTempC: Number((26 + rand() * 4).toFixed(1)),
      notes:
        failed > 0 && !isRunning
          ? "Board routed to rework. Failed points listed by test point ID."
          : null,
      summary: {
        total: readings.length,
        passed,
        failed,
        pending: pendingCount,
      },
      readings,
      createdAt: startedAt,
      updatedAt: startedAt,
    });
  }

  /* Newest first, and link each board to its most recent run. */
  runs.sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
  );

  for (const run of runs) {
    const board = mockBoards.find((b) => b.id === run.boardId);
    if (board && !board.lastTestRunId) board.lastTestRunId = run.id;
  }

  return runs;
}

export const mockTestRuns: TestRun[] = buildTestRuns();
