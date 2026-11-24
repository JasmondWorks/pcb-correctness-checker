"use client";

import { Cpu, KeyRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/common/page-header";
import { DescriptionList } from "@/components/common/description-list";
import { FixtureStatusBadge } from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import { useFixtures } from "@/services/fixtures/fixtures.hooks";
import { useBoardModels } from "@/services/board-models/board-models.hooks";
import { formatDateTime } from "@/lib/format";
import type { TenantScope } from "@/types/api";

export function FixturesView({
  scope,
  deviceTokenLast4,
}: {
  scope: TenantScope;
  deviceTokenLast4: string;
}) {
  const { fixtures, isLoading } = useFixtures(scope);
  const { boardModels } = useBoardModels(scope);

  const modelNames = (ids: string[]) =>
    ids
      .map((id) => boardModels.find((model) => model.id === id)?.name ?? id)
      .join(", ");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fixtures"
        description="Each bed-of-nails fixture has its own ESP32. It measures every test point and streams the readings back over Wi-Fi, so several boards can be tested at the same time."
      />

      <Card className="border-brand-primaryLight/40 bg-brand-primaryVeryLight/50">
        <CardContent className="flex flex-wrap items-center gap-3 py-4 text-sm">
          <KeyRound className="size-4 text-brand-primary" />
          <span>
            Fixtures sign in with this organization&apos;s device token, ending{" "}
            <span className="font-mono font-semibold">{deviceTokenLast4}</span>.
            The full token is only ever shown once, when it is created.
          </span>
        </CardContent>
      </Card>

      {isLoading ? (
        <p className="text-sm text-brand-muted">Loading fixtures…</p>
      ) : fixtures.length === 0 ? (
        <EmptyState
          icon={<Cpu className="size-6" />}
          title="No fixtures registered"
          description="Register a fixture to start sending readings from the shop floor."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {fixtures.map((fixture) => (
            <Card key={fixture.id}>
              <CardHeader>
                <CardTitle>
                  {fixture.fixtureCode} · {fixture.name}
                </CardTitle>
                <FixtureStatusBadge status={fixture.status} />
              </CardHeader>
              <CardContent className="space-y-4 py-5">
                {fixture.currentBoardSerial ? (
                  <p className="text-sm">
                    Currently testing{" "}
                    <span className="font-mono font-semibold">
                      {fixture.currentBoardSerial}
                    </span>
                  </p>
                ) : null}
                <DescriptionList
                  items={[
                    { label: "Location", value: fixture.location },
                    { label: "Spring probes", value: fixture.probeCount },
                    {
                      label: "Fits board models",
                      value: modelNames(fixture.boardModelIds),
                    },
                    { label: "ESP32 serial", value: fixture.espSerial, mono: true },
                    {
                      label: "Firmware",
                      value: fixture.firmwareVersion,
                      mono: true,
                    },
                    {
                      label: "Device token",
                      value: `•••• ${fixture.deviceTokenLast4}`,
                      mono: true,
                    },
                    { label: "Last seen", value: formatDateTime(fixture.lastSeenAt) },
                    { label: "Runs today", value: fixture.runsToday },
                  ]}
                />
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-brand-muted">
                    <span>Probe wear</span>
                    <span className="tabular-nums">{fixture.probeWearPct} %</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={
                        fixture.probeWearPct > 70
                          ? "h-full rounded-full bg-state-fail"
                          : fixture.probeWearPct > 40
                            ? "h-full rounded-full bg-state-warn"
                            : "h-full rounded-full bg-state-pass"
                      }
                      style={{ width: `${fixture.probeWearPct}%` }}
                    />
                  </div>
                  {fixture.probeWearPct > 50 ? (
                    <Badge tone="warn">Plan a probe change</Badge>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
