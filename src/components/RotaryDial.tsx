"use client";

import React, { useRef, useState } from "react";
import { CHANNELS, type ChannelId } from "@/data/channels";

interface RotaryDialProps {
  channel: ChannelId;
  powered: boolean;
  onSelectChannel: (channel: ChannelId) => void;
  size?: "sm" | "md";
}

const DIAL_ANGLES: Record<ChannelId, number> = {
  1: -125,
  2: -75,
  3: -25,
  4: 25,
  5: 75,
  6: 125,
};

const MIN_ANGLE = -125;
const MAX_ANGLE = 125;
/** 50° between notches; require 30° travel past current notch (10° hysteresis band) */
const STEP_THRESHOLD_DEG = 30;
/** Radius around knob center where circular atan2 gets noisy on small screens */
const CENTER_DEADZONE_PX = 12;
const WHEEL_STEP_DELTA = 55;
const WHEEL_COOLDOWN_MS = 150;
const WHEEL_IDLE_RESET_MS = 280;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function normalizeDeltaDeg(deg: number): number {
  let d = deg;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

export function RotaryDial({
  channel,
  powered,
  onSelectChannel,
  size = "md",
}: RotaryDialProps) {
  const knobRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });
  const lastPosRef = useRef({ x: 0, y: 0 });
  const lastPointerAngleRef = useRef<number | null>(null);
  const dialAngleRef = useRef<number>(DIAL_ANGLES[channel]);
  const dragChannelRef = useRef<ChannelId>(channel);

  const wheelDeltaRef = useRef(0);
  const lastWheelStepAtRef = useRef(0);
  const lastWheelEventAtRef = useRef(0);

  const [liveAngle, setLiveAngle] = useState<number | null>(null);

  const activeDef = CHANNELS[channel - 1];
  const displayAngle = liveAngle ?? DIAL_ANGLES[channel];
  const dim = size === "sm" ? 110 : 164;
  const knobDim = size === "sm" ? 48 : 84;
  const ringRadius = size === "sm" ? 42 : 68;

  const getPointerAngleIfOutsideDeadzone = (
    clientX: number,
    clientY: number
  ): number | null => {
    const el = knobRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    if (Math.hypot(dx, dy) < CENTER_DEADZONE_PX) {
      return null;
    }
    return (Math.atan2(dx, -dy) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    movedRef.current = false;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    dialAngleRef.current = DIAL_ANGLES[channel];
    dragChannelRef.current = channel;
    lastPointerAngleRef.current = getPointerAngleIfOutsideDeadzone(
      e.clientX,
      e.clientY
    );
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;

    const totalDist = Math.hypot(
      e.clientX - startPosRef.current.x,
      e.clientY - startPosRef.current.y
    );
    // Require > 10px travel before treating a slightly wobbly touch as a drag
    if (!movedRef.current && totalDist <= 10) return;

    if (!movedRef.current) {
      movedRef.current = true;
      lastPosRef.current = { x: e.clientX, y: e.clientY };
      lastPointerAngleRef.current = getPointerAngleIfOutsideDeadzone(
        e.clientX,
        e.clientY
      );
      setLiveAngle(dialAngleRef.current);
      return;
    }

    const pointerAngle = getPointerAngleIfOutsideDeadzone(e.clientX, e.clientY);
    let stepDeg = 0;

    if (lastPointerAngleRef.current !== null && pointerAngle !== null) {
      // Relative unwrapped delta prevents the -180/+180 seam from jumping Ch 1 <-> Ch 6
      stepDeg = clamp(
        normalizeDeltaDeg(pointerAngle - lastPointerAngleRef.current),
        -28,
        28
      );
    } else {
      // Smooth linear fallback when pointer is near the center of the knob
      const dx = e.clientX - lastPosRef.current.x;
      const dy = e.clientY - lastPosRef.current.y;
      stepDeg = clamp((dx - dy) * 0.85, -24, 24);
    }

    lastPosRef.current = { x: e.clientX, y: e.clientY };
    lastPointerAngleRef.current = pointerAngle;

    const nextAngle = clamp(
      dialAngleRef.current + stepDeg,
      MIN_ANGLE,
      MAX_ANGLE
    );
    dialAngleRef.current = nextAngle;
    setLiveAngle(nextAngle);

    const activeCh = dragChannelRef.current;
    const anchor = DIAL_ANGLES[activeCh];
    if (activeCh < 6 && nextAngle >= anchor + STEP_THRESHOLD_DEG) {
      const nextCh = (activeCh + 1) as ChannelId;
      dragChannelRef.current = nextCh;
      onSelectChannel(nextCh);
    } else if (activeCh > 1 && nextAngle <= anchor - STEP_THRESHOLD_DEG) {
      const nextCh = (activeCh - 1) as ChannelId;
      dragChannelRef.current = nextCh;
      onSelectChannel(nextCh);
    }
  };

  const finishDrag = (allowTap: boolean) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setLiveAngle(null);

    if (allowTap && !movedRef.current) {
      // Single click/tap on the center knob turns TV on or advances one channel
      if (!powered) {
        onSelectChannel(channel);
      } else {
        const next = ((channel % 6) + 1) as ChannelId;
        onSelectChannel(next);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const now = performance.now();
    if (now - lastWheelEventAtRef.current > WHEEL_IDLE_RESET_MS) {
      wheelDeltaRef.current = 0;
    }
    lastWheelEventAtRef.current = now;

    const delta =
      Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (delta === 0) return;

    wheelDeltaRef.current += delta;

    if (now - lastWheelStepAtRef.current < WHEEL_COOLDOWN_MS) {
      return;
    }

    if (wheelDeltaRef.current >= WHEEL_STEP_DELTA) {
      wheelDeltaRef.current = 0;
      lastWheelStepAtRef.current = now;
      if (channel < 6) onSelectChannel((channel + 1) as ChannelId);
    } else if (wheelDeltaRef.current <= -WHEEL_STEP_DELTA) {
      wheelDeltaRef.current = 0;
      lastWheelStepAtRef.current = now;
      if (channel > 1) onSelectChannel((channel - 1) as ChannelId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      if (channel < 6) onSelectChannel((channel + 1) as ChannelId);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      if (channel > 1) onSelectChannel((channel - 1) as ChannelId);
    }
  };

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: dim, height: dim }}
      onWheel={handleWheel}
    >
      {/* Radial channel markers 1..6 positioned cleanly outside the circular knob */}
      {CHANNELS.map((ch) => {
        const deg = DIAL_ANGLES[ch.id];
        const rad = ((deg - 90) * Math.PI) / 180;
        const x = Math.cos(rad) * ringRadius;
        const y = Math.sin(rad) * ringRadius;
        const isActive = powered && ch.id === channel;

        return (
          <button
            key={ch.id}
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onSelectChannel(ch.id);
            }}
            aria-label={`Channel ${ch.id}: ${ch.name}`}
            style={{
              left: `calc(50% + ${x.toFixed(2)}px)`,
              top: `calc(50% + ${y.toFixed(2)}px)`,
              transform: "translate(-50%, -50%)",
              color: isActive
                ? activeDef.theme.textAccent
                : "rgba(214, 198, 178, 0.58)",
              textShadow: isActive ? `0 0 10px ${activeDef.theme.primary}` : "none",
            }}
            className={`absolute z-20 flex cursor-pointer items-center justify-center rounded-full font-mono font-medium transition-colors duration-150 hover:bg-amber-200/12 hover:text-amber-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-300/60 ${
              size === "sm" ? "h-6 w-6 text-[11px]" : "h-7 w-7 text-[11px]"
            }`}
          >
            {ch.id}
          </button>
        );
      })}

      {/* Subtle notched bezel ring */}
      <div
        className="pointer-events-none absolute rounded-full border border-amber-200/10 bg-black/40 shadow-inner"
        style={{ width: knobDim + 12, height: knobDim + 12 }}
      />

      {/* Tactile rotary bakelite & brass knob (circular hit area via clip-path) */}
      <div
        ref={knobRef}
        role="slider"
        tabIndex={0}
        aria-label="Channel Selector Dial"
        aria-valuemin={1}
        aria-valuemax={6}
        aria-valuenow={channel}
        aria-valuetext={`Channel ${channel}: ${activeDef.name}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => finishDrag(true)}
        onPointerCancel={() => finishDrag(false)}
        onLostPointerCapture={() => finishDrag(false)}
        onKeyDown={handleKeyDown}
        style={{
          width: knobDim,
          height: knobDim,
          clipPath: "circle(50% at 50% 50%)",
          transform: `rotate(${displayAngle}deg)`,
          transition:
            liveAngle === null
              ? "transform 240ms cubic-bezier(0.22, 1.35, 0.36, 1)"
              : "none",
          boxShadow:
            "0 8px 18px rgba(0,0,0,0.75), inset 0 1px 1px rgba(255,235,205,0.22), inset 0 -3px 8px rgba(0,0,0,0.8)",
        }}
        className="relative z-10 cursor-grab touch-none rounded-full bg-[radial-gradient(circle_at_35%_30%,#3b332d_0%,#1c1714_65%,#0f0c0a_100%)] active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
      >
        {/* Knurled inner metallic ring */}
        <div className="pointer-events-none absolute inset-2 rounded-full border border-amber-100/15 bg-[radial-gradient(circle_at_40%_30%,#2d2722_0%,#14110f_100%)]" />

        {/* Brass / glowing indicator ridge */}
        <div
          className="pointer-events-none absolute top-2 left-1/2 h-[38%] w-1.5 -translate-x-1/2 rounded-full transition-colors duration-300"
          style={{
            background: powered ? activeDef.theme.primary : "#6b5d52",
            boxShadow: powered ? `0 0 8px ${activeDef.theme.primary}` : "none",
          }}
        />

        {/* Center cap */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-100/20 bg-stone-900/90" />
      </div>
    </div>
  );
}
