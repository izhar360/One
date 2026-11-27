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
  const [liveAngle, setLiveAngle] = useState<number | null>(null);

  const activeDef = CHANNELS[channel - 1];
  const displayAngle = liveAngle ?? DIAL_ANGLES[channel];
  const dim = size === "sm" ? 98 : 164;
  const knobDim = size === "sm" ? 48 : 84;
  const ringRadius = size === "sm" ? 40 : 68;

  const angleToChannel = (deg: number): ChannelId => {
    const clamped = Math.max(-135, Math.min(135, deg));
    let closest: ChannelId = 1;
    let bestDist = Infinity;
    for (const ch of [1, 2, 3, 4, 5, 6] as ChannelId[]) {
      const d = Math.abs(DIAL_ANGLES[ch] - clamped);
      if (d < bestDist) {
        bestDist = d;
        closest = ch;
      }
    }
    return closest;
  };

  const computePointerAngle = (clientX: number, clientY: number): number => {
    const el = knobRef.current;
    if (!el) return DIAL_ANGLES[channel];
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(clientX - cx, -(clientY - cy));
    return (rad * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    movedRef.current = false;
    startPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dist = Math.hypot(
      e.clientX - startPosRef.current.x,
      e.clientY - startPosRef.current.y
    );
    // Require > 6px pointer travel before treating interaction as a drag
    if (!movedRef.current && dist <= 6) return;

    movedRef.current = true;
    const deg = computePointerAngle(e.clientX, e.clientY);
    const clamped = Math.max(-135, Math.min(135, deg));
    setLiveAngle(clamped);
    const next = angleToChannel(clamped);
    if (next !== channel) {
      onSelectChannel(next);
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setLiveAngle(null);
    if (!movedRef.current) {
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
    if (e.deltaY > 0 || e.deltaX > 0) {
      if (channel < 6) onSelectChannel((channel + 1) as ChannelId);
    } else if (e.deltaY < 0 || e.deltaX < 0) {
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
            onClick={(e) => {
              e.stopPropagation();
              onSelectChannel(ch.id);
            }}
            aria-label={`Channel ${ch.id}: ${ch.name}`}
            style={{
              transform: `translate(${x}px, ${y}px)`,
              color: isActive
                ? activeDef.theme.textAccent
                : "rgba(214, 198, 178, 0.52)",
              textShadow: isActive ? `0 0 10px ${activeDef.theme.primary}` : "none",
            }}
            className={`absolute z-20 flex cursor-pointer items-center justify-center rounded-full font-mono font-medium transition-all duration-200 hover:scale-125 hover:text-amber-100 focus:outline-none ${
              size === "sm" ? "h-5 w-5 text-[10px]" : "h-6 w-6 text-[11px]"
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
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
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
