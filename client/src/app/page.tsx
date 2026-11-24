import Link from "next/link";
import Image from "next/image";
import {
  CircuitBoard,
  Cpu,
  FileSearch,
  QrCode,
  ScanLine,
  Tag,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { APP_NAME, DEFAULT_ORG_SLUG } from "@/lib/constants";

const STEPS = [
  {
    title: "Issue the serials",
    image: "/illustrations/step-serials.svg",
    body: "Generate a unique serial for every board, export the list as a CSV, and send it with your fabrication order. The fabricator marks each serial on its own board.",
  },
  {
    title: "Check what arrived",
    image: "/illustrations/step-receiving.svg",
    body: "Scan the boards at goods-in. Each scan is matched against the list you issued, so anything missing, scanned twice, or never issued is flagged on the spot.",
  },
  {
    title: "Test on the fixture",
    image: "/illustrations/step-fixture.svg",
    body: "Put the assembled board on the bed-of-nails. The fixture's ESP32 measures every test point and sends the readings straight to the app. Several fixtures can run at once.",
  },
  {
    title: "Keep the record",
    image: "/illustrations/step-record.svg",
    body: "Every run is stored with the serial, the operator, the assembler, the fixture, the benchmark version, and every raw reading. Open any past run and see exactly what it saw.",
  },
];

const FEATURES = [
  {
    icon: Tag,
    title: "Test points have names a person can use",
    body: "Points are TP1, TP2, TP3 — the same IDs printed next to the pads on the board. Every table and alert leads with the ID, so an operator can find the point by hand: TP7, 3V3 rail, measured 2.91 V, expected 3.30 V.",
  },
  {
    icon: CircuitBoard,
    title: "See the board, not a spreadsheet",
    body: "Upload a photo of the top of the board, drop a marker on each test point, and the markers turn green or red as readings come in. Zoom, pan, and flip to the bottom side. No image yet? You get a plain outline that still works.",
  },
  {
    icon: FileSearch,
    title: "More than pass or fail",
    body: "Voltage, current, resistance, frequency and logic level, each with its own unit and tolerance. The raw numbers are kept, so you can see a board that only just passed before it becomes a return.",
  },
  {
    icon: Cpu,
    title: "Built for a real line",
    body: "Each fixture has its own ESP32 and signs in with a device token, so you can run several boards side by side and still know which rig measured what.",
  },
  {
    icon: QrCode,
    title: "A page you can show customers",
    body: "The QR code on the enclosure opens a plain spec page for the product. Serials, test history, readings and operator names stay inside your company.",
  },
  {
    icon: ScanLine,
    title: "One board, one history",
    body: "Search a serial and read its whole life: when it arrived, who assembled it, every test it has been through, and what each one measured.",
  },
];

export default function LandingPage() {
  const demoHref = `/app/${DEFAULT_ORG_SLUG}`;

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-10 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <span className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-md bg-brand-primary text-xs font-bold text-primary-foreground">
              PP
            </span>
            <span className="text-sm font-semibold">{APP_NAME}</span>
          </span>
          <nav className="flex items-center gap-2">
            <Link
              href="/m/sense-hub-a"
              className="hidden text-sm text-brand-muted hover:text-foreground sm:block"
            >
              Example product page
            </Link>
            <Link href={demoHref} className={buttonVariants({ size: "sm" })}>
              Open the app
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          <div className="space-y-6">
            <Badge tone="brand">Electronics manufacturing quality checks</Badge>
            <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight lg:text-5xl">
              Know that every board you ship was actually tested.
            </h1>
            <p className="max-w-xl text-lg text-brand-muted">
              {APP_NAME} checks each assembled board against a benchmark you
              write yourself, point by point. It records what was measured, who
              was on the line, and which fixture did the work — and keeps that
              record for as long as you need it.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={demoHref}
                className={buttonVariants({ size: "lg" })}
              >
                Open the app
              </Link>
              <Link
                href="/m/sense-hub-a"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                See a customer page
              </Link>
            </div>
            <p className="text-sm text-brand-muted">
              Works with boards designed in KiCad or Altium and fabricated
              anywhere. Nothing to install on the shop floor but the fixture.
            </p>
          </div>
          <Image
            src="/illustrations/hero-board.svg"
            alt="A board on the 2D board view: markers labelled TP1 to TP11 sit on the board image, green where the reading is inside tolerance and red where it is not, next to a panel of readings."
            width={880}
            height={560}
            unoptimized
            priority
            className="w-full rounded-xl border border-border"
          />
        </section>

        {/* How it works */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-5 py-14 lg:py-18">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-2xl font-semibold tracking-tight">
                Four steps, start to finish
              </h2>
              <p className="text-brand-muted">
                This is the same path your boards already take. The app just
                keeps hold of what happened at each stage.
              </p>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {STEPS.map((step, index) => (
                <Card key={step.title} className="overflow-hidden">
                  <Image
                    src={step.image}
                    alt=""
                    width={420}
                    height={240}
                    unoptimized
                    className="w-full border-b border-border"
                  />
                  <CardContent className="space-y-1.5 py-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-primary">
                      Step {index + 1}
                    </p>
                    <h3 className="text-base font-semibold">{step.title}</h3>
                    <p className="text-sm text-brand-muted">{step.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-5 py-14 lg:py-18">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight">
              Made for the people doing the testing
            </h2>
            <p className="text-brand-muted">
              Nothing here needs a manual. If you can find TP7 on the board, you
              can use this.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="space-y-2">
                  <span className="grid size-9 place-items-center rounded-md bg-brand-primaryVeryLight text-brand-primary">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <h3 className="text-base font-semibold">{feature.title}</h3>
                  <p className="text-sm text-brand-muted">{feature.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Closing */}
        <section className="border-t border-border bg-brand-primaryVeryLight/60">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-12">
            <div className="max-w-xl space-y-2">
              <h2 className="text-xl font-semibold tracking-tight">
                Have a look around
              </h2>
              <p className="text-sm text-brand-muted">
                The demo is loaded with example boards, fixtures and test runs,
                so you can see what a week on the line looks like. Nothing you
                click changes real data.
              </p>
            </div>
            <Link href={demoHref} className={buttonVariants({ size: "lg" })}>
              Open the app
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-brand-muted">
          <span>
            {APP_NAME} · in-house build, running on example data while the
            backend is being written.
          </span>
          <span className="flex gap-4">
            <Link href={demoHref} className="hover:text-foreground">
              App
            </Link>
            <Link href="/m/sense-hub-a" className="hover:text-foreground">
              Example product page
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
