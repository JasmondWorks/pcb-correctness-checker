import { Badge, type BadgeProps } from "@/components/ui/badge";
import {
  BOARD_STATUS_LABELS,
  SCAN_OUTCOME_LABELS,
  type BoardStatus,
  type ScanOutcome,
} from "@/services/boards/boards.schema";
import {
  FIXTURE_STATUS_LABELS,
  type FixtureStatus,
} from "@/services/fixtures/fixtures.schema";
import {
  TEST_RUN_STATUS_LABELS,
  type TestRunStatus,
  type Verdict,
} from "@/services/test-runs/test-runs.schema";
import {
  SERIAL_BATCH_STATUS_LABELS,
  type SerialBatchStatus,
} from "@/services/serial-batches/serial-batches.schema";

type Tone = NonNullable<BadgeProps["tone"]>;

const BOARD_TONES: Record<BoardStatus, Tone> = {
  issued: "neutral",
  received: "neutral",
  assembled: "brand",
  passed: "pass",
  failed: "fail",
  quarantined: "warn",
};

const RUN_TONES: Record<TestRunStatus, Tone> = {
  running: "brand",
  passed: "pass",
  failed: "fail",
  aborted: "warn",
};

const FIXTURE_TONES: Record<FixtureStatus, Tone> = {
  online: "pass",
  testing: "brand",
  offline: "neutral",
  maintenance: "warn",
};

const VERDICT_TONES: Record<Verdict, Tone> = {
  pass: "pass",
  fail: "fail",
  pending: "neutral",
};

const VERDICT_LABELS: Record<Verdict, string> = {
  pass: "In tolerance",
  fail: "Out of tolerance",
  pending: "Waiting",
};

const SCAN_TONES: Record<ScanOutcome, Tone> = {
  matched: "pass",
  duplicate: "warn",
  unexpected: "warn",
  missing: "fail",
};

const BATCH_TONES: Record<SerialBatchStatus, Tone> = {
  issued: "neutral",
  sent_to_fabricator: "brand",
  partially_received: "warn",
  received: "pass",
  closed: "neutral",
};

export function BoardStatusBadge({ status }: { status: BoardStatus }) {
  return <Badge tone={BOARD_TONES[status]}>{BOARD_STATUS_LABELS[status]}</Badge>;
}

export function RunStatusBadge({ status }: { status: TestRunStatus }) {
  return <Badge tone={RUN_TONES[status]}>{TEST_RUN_STATUS_LABELS[status]}</Badge>;
}

export function FixtureStatusBadge({ status }: { status: FixtureStatus }) {
  return (
    <Badge tone={FIXTURE_TONES[status]}>{FIXTURE_STATUS_LABELS[status]}</Badge>
  );
}

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return <Badge tone={VERDICT_TONES[verdict]}>{VERDICT_LABELS[verdict]}</Badge>;
}

export function ScanOutcomeBadge({ outcome }: { outcome: ScanOutcome }) {
  return <Badge tone={SCAN_TONES[outcome]}>{SCAN_OUTCOME_LABELS[outcome]}</Badge>;
}

export function BatchStatusBadge({ status }: { status: SerialBatchStatus }) {
  return (
    <Badge tone={BATCH_TONES[status]}>
      {SERIAL_BATCH_STATUS_LABELS[status]}
    </Badge>
  );
}
