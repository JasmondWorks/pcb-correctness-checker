"use client";

import * as React from "react";
import { Maximize2, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ToggleGroup } from "@/components/ui/toggle-group";

export type BoardSide = "top" | "bottom";

/**
 * One marker on the 2D board view. Position is a percentage of the board
 * image's width and height, so the same benchmark works for any image size.
 */
export type BoardMarker = {
  tpId: string;
  name: string;
  side: BoardSide;
  xPct: number;
  yPct: number;
  /** `undefined` while the point has not been measured yet. */
  verdict?: "pass" | "fail" | "pending";
  readingLabel?: string;
};

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 4;

/**
 * The 2D board view. There is no 3D model: this is the uploaded top view image
 * (and optional bottom view) with a labelled marker at each test point. With no
 * image uploaded it draws a plain placeholder outline instead, so a brand-new
 * board model is still usable.
 */
export function BoardView2D({
  boardName,
  widthMm,
  heightMm,
  topImageUrl,
  bottomImageUrl,
  markers,
  selectedTpId,
  onSelectTestPoint,
  side,
  onSideChange,
  className,
}: {
  boardName: string;
  widthMm: number;
  heightMm: number;
  topImageUrl: string | null;
  bottomImageUrl: string | null;
  markers: BoardMarker[];
  selectedTpId?: string | null;
  onSelectTestPoint?: (tpId: string) => void;
  side: BoardSide;
  onSideChange: (side: BoardSide) => void;
  className?: string;
}) {
  const [zoom, setZoom] = React.useState(1);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const dragState = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const imageUrl = side === "top" ? topImageUrl : bottomImageUrl;
  const visibleMarkers = markers.filter((marker) => marker.side === side);

  const reset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    /* Let marker clicks through; only the backdrop pans. */
    if ((event.target as HTMLElement).closest("[data-marker]")) return;
    dragState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragState.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setOffset({
      x: drag.originX + (event.clientX - drag.startX),
      y: drag.originY + (event.clientY - drag.startY),
    });
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragState.current?.pointerId === event.pointerId) {
      dragState.current = null;
    }
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    setZoom((current) =>
      clamp(current * (event.deltaY < 0 ? 1.12 : 0.89), MIN_ZOOM, MAX_ZOOM),
    );
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ToggleGroup<BoardSide>
          label="Board side"
          value={side}
          onChange={onSideChange}
          options={[
            { label: "Top view", value: "top" },
            { label: "Bottom view", value: "bottom" },
          ]}
        />
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => clamp(z * 0.85, MIN_ZOOM, MAX_ZOOM))}
          >
            <Minus />
          </Button>
          <span className="w-12 text-center text-xs tabular-nums text-brand-muted">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => clamp(z * 1.18, MIN_ZOOM, MAX_ZOOM))}
          >
            <Plus />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Reset view"
            onClick={reset}
          >
            <Maximize2 />
          </Button>
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-lg border border-border bg-muted/40 touch-none"
        style={{ aspectRatio: `${widthMm} / ${heightMm}` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={handleWheel}
      >
        <div
          className="absolute inset-0 origin-center"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          }}
        >
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={`${boardName} ${side} view`}
              className="absolute inset-0 h-full w-full select-none object-contain"
              draggable={false}
            />
          ) : (
            <PlaceholderBoard side={side} />
          )}

          {visibleMarkers.map((marker) => (
            <Marker
              key={marker.tpId}
              marker={marker}
              isSelected={marker.tpId === selectedTpId}
              onSelect={onSelectTestPoint}
            />
          ))}
        </div>

        {visibleMarkers.length === 0 ? (
          <p className="absolute inset-x-0 bottom-3 text-center text-xs text-brand-muted">
            No test points on the {side} side of this board.
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-brand-muted">
        <LegendDot className="bg-state-pass" label="In tolerance" />
        <LegendDot className="bg-state-fail" label="Out of tolerance" />
        <LegendDot className="bg-state-pending" label="Waiting" />
        <span className="ml-auto">
          Drag to pan, scroll to zoom. {widthMm} × {heightMm} mm.
        </span>
      </div>
    </div>
  );
}

function Marker({
  marker,
  isSelected,
  onSelect,
}: {
  marker: BoardMarker;
  isSelected: boolean;
  onSelect?: (tpId: string) => void;
}) {
  const verdict = marker.verdict ?? "pending";
  return (
    <button
      type="button"
      data-marker
      onClick={() => onSelect?.(marker.tpId)}
      title={`${marker.tpId} · ${marker.name}${marker.readingLabel ? ` · ${marker.readingLabel}` : ""}`}
      aria-label={`${marker.tpId}, ${marker.name}${marker.readingLabel ? `, ${marker.readingLabel}` : ""}`}
      className="absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none"
      style={{ left: `${marker.xPct}%`, top: `${marker.yPct}%` }}
    >
      <span className="flex flex-col items-center gap-0.5">
        <span
          className={cn(
            "board-marker block size-3.5 rounded-full border-2 border-white transition-transform",
            verdict === "pass" && "bg-state-pass",
            verdict === "fail" && "bg-state-fail",
            verdict === "pending" && "bg-state-pending",
            isSelected && "scale-150 ring-2 ring-brand-primary",
          )}
        />
        <span
          className={cn(
            "rounded px-1 text-[0.5rem] font-semibold leading-tight",
            isSelected
              ? "bg-brand-primary text-primary-foreground"
              : "bg-white/85 text-brand-ink",
          )}
        >
          {marker.tpId}
        </span>
      </span>
    </button>
  );
}

/** Drawn when no board image has been uploaded yet. */
function PlaceholderBoard({ side }: { side: BoardSide }) {
  return (
    <svg
      viewBox="0 0 400 280"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <rect
        x="6"
        y="6"
        width="388"
        height="268"
        rx="14"
        className="fill-brand-primaryVeryLight stroke-brand-primaryLight"
        strokeWidth="2"
      />
      {[
        [30, 30],
        [370, 30],
        [30, 250],
        [370, 250],
      ].map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="7"
          className="fill-transparent stroke-brand-primaryLight"
          strokeWidth="2"
        />
      ))}
      <text
        x="200"
        y="150"
        textAnchor="middle"
        className="fill-brand-muted"
        style={{ fontSize: 13 }}
      >
        No {side} view image uploaded
      </text>
    </svg>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-2.5 rounded-full", className)} />
      {label}
    </span>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
