# firmware

ESP32 firmware for the bed-of-nails test fixtures. **Not implemented yet.**

Each fixture has its own ESP32. It measures every test point through the spring
probes and streams the readings to `server/` over Wi-Fi, so several fixtures can
test boards in parallel.

## Planned shape

```
src/
  main.cpp          setup/loop, state machine: idle -> probing -> reporting
  wifi.cpp          Wi-Fi + WebSocket client, reconnect with backoff
  measure.cpp       per-quantity sampling: voltage, current, resistance, frequency, logic
  config.h          fixture code, probe-to-test-point map, device token
```

Target toolchain: PlatformIO (`espressif32`, Arduino framework).

## What the firmware has to get right

- **Report by test point ID.** A reading is `{ tpId: "TP7", quantity, unit,
  samples: [...] }`. The ID matches the silkscreen next to the pad, and the
  backend stores it as-is — the firmware never renumbers points.
- **Send raw samples, not verdicts.** Averaging and tolerance checks happen
  server-side against the published benchmark version, so a run can be
  re-evaluated later without re-testing the board.
- **Authenticate with the per-organization device token** from `config.h`, sent
  on connect. One token per organization, not per fixture.
- **Report the firmware version on every run** — it is part of the trace record.
- **Survive a dropped link.** Buffer readings locally and resend; a board that
  was probed must never silently lose its run.
