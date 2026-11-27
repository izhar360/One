"use client";

import React, { useEffect, useRef, useState } from "react";
import { CHANNELS, type ChannelId } from "@/data/channels";
import { ChannelCanvas } from "@/components/ChannelCanvas";
import { RotaryDial } from "@/components/RotaryDial";

interface RetroTVProps {
  powered: boolean;
  channel: ChannelId;
  flickToken: number;
  muted: boolean;
  onTogglePower: () => void;
  onSelectChannel: (ch: ChannelId) => void;
  onToggleMute: () => void;
  onOpenEssence: () => void;
}

export function RetroTV({
  powered,
  channel,
  flickToken,
  muted,
  onTogglePower,
  onSelectChannel,
  onToggleMute,
  onOpenEssence,
}: RetroTVProps) {
  const def = CHANNELS[channel - 1];
  const isVoid = powered && channel === 6;
  const isOne = powered && channel === 5;
  const swipeStartX = useRef<number | null>(null);
  const crtGlassRef = useRef<HTMLDivElement | null>(null);

  const [crtMetrics, setCrtMetrics] = useState<{
    focalCenter: { x: number; y: number };
    crtSize: { w: number; h: number };
  }>({
    focalCenter: { x: 0.5, y: 0.46 },
    crtSize: { w: 0, h: 0 },
  });

  useEffect(() => {
    const measureCrt = () => {
      const el = crtGlassRef.current;
      if (!el || window.innerWidth <= 0 || window.innerHeight <= 0) return;
      const rect = el.getBoundingClientRect();
      setCrtMetrics({
        focalCenter: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight,
        },
        crtSize: { w: rect.width, h: rect.height },
      });
    };

    measureCrt();
    const ro = new ResizeObserver(measureCrt);
    if (crtGlassRef.current) ro.observe(crtGlassRef.current);
    window.addEventListener("resize", measureCrt, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureCrt);
    };
  }, [channel, powered]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      swipeStartX.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!powered || swipeStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) < 48) return;
    if (dx < 0 && channel < 6) {
      onSelectChannel((channel + 1) as ChannelId);
    } else if (dx > 0 && channel > 1) {
      onSelectChannel((channel - 1) as ChannelId);
    }
  };

  const cabinetOpacity = !powered ? 1 : def.tvOpacity;

  return (
    <div className="relative flex w-full max-w-5xl flex-col items-center justify-center px-2 sm:px-6">
      {/* Ambient cosmic aura behind the television */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-12 rounded-full blur-3xl transition-all duration-1000"
        style={{
          background: powered
            ? `radial-gradient(circle, ${def.theme.glow} 0%, transparent 70%)`
            : "radial-gradient(circle, rgba(232,148,86,0.06) 0%, transparent 65%)",
          opacity: isVoid ? 0 : 1,
        }}
      />

      {/* Full-viewport canvas layer pre-warmed at Ch 4+ so Ch 4 -> 5 -> 6 morphs seamlessly centered on CRT */}
      <div
        className={`fixed inset-0 z-10 transition-opacity duration-1000 ${
          isVoid || isOne ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {powered && channel >= 4 && (
          <ChannelCanvas
            powered={powered}
            channel={channel}
            flickToken={flickToken}
            fullViewport
            focalCenter={crtMetrics.focalCenter}
            crtSize={crtMetrics.crtSize}
          />
        )}
      </div>

      {/* 1970s Walnut & Brass Retro Television Cabinet */}
      <div
        className="pointer-events-none relative z-20 flex w-full flex-col overflow-hidden rounded-[26px] transition-all duration-1000 md:flex-row md:rounded-[34px]"
        style={{
          opacity: isVoid ? 0 : 1,
          transform: isVoid ? "scale(1.06)" : "scale(1)",
          boxShadow:
            isOne || isVoid
              ? "none"
              : powered
                ? `0 32px 85px rgba(0,0,0,0.85), 0 0 60px ${def.theme.glow}`
                : "0 30px 80px rgba(0,0,0,0.85)",
        }}
      >
        {/* Walnut Woodgrain Outer Shell */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[26px] border border-amber-200/15 transition-opacity duration-1000 md:rounded-[34px]"
          style={{
            opacity: cabinetOpacity,
            background:
              "linear-gradient(155deg, #3b261a 0%, #24160f 45%, #170e09 100%)",
          }}
        />
        {/* Subtle horizontal woodgrain lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[26px] opacity-25 mix-blend-overlay transition-opacity duration-1000 md:rounded-[34px]"
          style={{
            opacity: cabinetOpacity * 0.25,
            backgroundImage:
              "repeating-linear-gradient(178deg, rgba(255,215,170,0.08) 0px, rgba(0,0,0,0.22) 3px, transparent 6px)",
          }}
        />

        {/* LEFT / TOP: Curved Phosphor CRT Glass Screen */}
        <div className="relative z-10 flex-1 p-2 sm:p-4 md:p-5">
          <div
            ref={crtGlassRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={!powered ? onTogglePower : undefined}
            className={`relative h-[53dvh] min-h-[340px] max-h-[520px] w-full overflow-hidden rounded-[20px] border-2 transition-all duration-1000 md:h-auto md:min-h-0 md:max-h-none md:aspect-[16/11] md:rounded-[26px] ${
              !powered
                ? "pointer-events-auto cursor-pointer"
                : isOne || isVoid
                  ? "pointer-events-none"
                  : "pointer-events-auto"
            }`}
            style={{
              backgroundColor: isOne || isVoid ? "transparent" : "#040408",
              boxShadow:
                isOne || isVoid
                  ? "none"
                  : "inset 0 0 50px rgba(0,0,0,0.95)",
              borderColor:
                cabinetOpacity > 0.4
                  ? "rgba(255,228,196,0.16)"
                  : "rgba(255,255,255,0.08)",
            }}
          >
            {/* Active 60fps Generative Canvas inside CRT */}
            <div
              className={`h-full w-full transition-opacity duration-1000 ${
                isOne || isVoid ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              <ChannelCanvas
                powered={powered}
                channel={channel}
                flickToken={flickToken}
              />
            </div>

            {/* Subtle CRT aperture grille / phosphor scanlines */}
            <div
              aria-hidden="true"
              className="crt-scanlines pointer-events-none absolute inset-0 transition-opacity duration-700"
              style={{ opacity: powered ? Math.min(0.45, cabinetOpacity * 0.45) : 0.2 }}
            />

            {/* Curved glass specular reflection & barrel vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[20px] transition-opacity duration-700 md:rounded-[26px]"
              style={{
                opacity: cabinetOpacity,
                background:
                  "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.06) 0%, transparent 45%), radial-gradient(circle at 50% 50%, transparent 58%, rgba(0,0,0,0.72) 100%)",
              }}
            />

            {/* Power-Off Standby Invitation (brief, clear concept — no name-dropping) */}
            {!powered && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/25 bg-amber-500/10 shadow-[0_0_25px_rgba(232,148,86,0.22)]">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]" />
                </div>
                <p className="font-serif text-xl tracking-wide text-stone-100 sm:text-2xl">
                  Look at someone. Turn the dial.
                </p>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-stone-400 sm:text-[13px]">
                  Six ways of seeing who you are — from outer body to quiet stillness.
                </p>
                <span className="mt-4 rounded-full border border-amber-200/25 bg-amber-500/10 px-4 py-1.5 font-mono text-[10px] tracking-[0.22em] text-amber-200 uppercase">
                  Power on
                </span>
              </div>
            )}

            {/* Minimal Vintage OSD Channel Readout (Top) */}
            {powered && !isVoid && (
              <div className="pointer-events-none absolute top-3.5 right-4 left-4 flex items-center justify-between sm:top-4 sm:right-5 sm:left-5">
                <span
                  className="font-mono text-[11px] tracking-[0.2em] uppercase transition-colors duration-500"
                  style={{
                    color: def.theme.textAccent,
                    textShadow: `0 0 12px ${def.theme.primary}`,
                    opacity: 0.85,
                  }}
                >
                  {def.code} · {def.name}
                </span>
                <span className="font-mono text-[10px] tracking-widest text-stone-400/70 uppercase">
                  {def.inTime ? "in time" : "timeless"}
                </span>
              </div>
            )}

            {/* Whispered Single-Line Story Cue + Channel-Specific "?" Guide */}
            {powered && !isVoid && (
              <div className="pointer-events-none absolute right-4 bottom-3.5 left-4 flex items-end justify-between gap-3 sm:right-5 sm:bottom-4 sm:left-5">
                <p className="max-w-md font-serif text-sm italic leading-snug text-stone-200/85 drop-shadow sm:text-base">
                  {def.whisper}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenEssence();
                  }}
                  aria-label={`About ${def.name}`}
                  className="pointer-events-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/45 font-mono text-xs text-stone-200 backdrop-blur-sm transition hover:border-white/45 hover:text-white"
                >
                  ?
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT (Desktop) / BOTTOM (Mobile): Tactile Retro Control Console */}
        <div
          className={`relative z-10 flex flex-row items-center justify-between gap-2 border-t border-amber-200/10 px-3 py-2 transition-opacity duration-1000 md:w-56 md:flex-col md:justify-between md:gap-3 md:border-t-0 md:border-l md:px-5 md:py-6 ${
            isVoid ? "pointer-events-none" : "pointer-events-auto"
          }`}
          style={{
            opacity: cabinetOpacity,
            background:
              "linear-gradient(180deg, rgba(28,19,14,0.78) 0%, rgba(16,11,8,0.92) 100%)",
          }}
        >
          {/* Top Brand Plate & Vintage Channel Window (Desktop) */}
          <div className="hidden w-full flex-col items-center gap-3 md:flex">
            <div className="flex w-full items-center justify-between border-b border-amber-200/10 pb-2.5">
              <span className="font-serif text-sm tracking-[0.28em] text-amber-100/75 uppercase">
                ONE · CRT
              </span>
              <span
                className="h-2 w-2 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: powered ? def.theme.primary : "#44362d",
                  boxShadow: powered ? `0 0 10px ${def.theme.primary}` : "none",
                }}
              />
            </div>

            {/* Backlit Nixie / Phosphor Channel Window */}
            <div className="flex w-full items-center justify-between rounded-lg border border-black/80 bg-[#080706] px-3 py-2 shadow-inner">
              <span className="font-mono text-[10px] tracking-widest text-stone-500 uppercase">
                Layer
              </span>
              <span
                className="font-mono text-base font-semibold tracking-wider transition-colors duration-300"
                style={{
                  color: powered ? def.theme.textAccent : "#332a24",
                  textShadow: powered ? `0 0 10px ${def.theme.primary}` : "none",
                }}
              >
                {powered ? `0${channel}` : "--"}
              </span>
            </div>
          </div>

          {/* Mobile Prev Button + Compact Dial + Next Button */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              disabled={!powered || channel <= 1}
              onClick={() => channel > 1 && onSelectChannel((channel - 1) as ChannelId)}
              aria-label="Previous channel"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-200/15 bg-black/40 font-mono text-sm text-stone-300 transition active:scale-95 disabled:opacity-25"
            >
              ‹
            </button>
            <RotaryDial
              channel={channel}
              powered={powered}
              onSelectChannel={onSelectChannel}
              size="sm"
            />
            <button
              type="button"
              disabled={!powered || channel >= 6}
              onClick={() => channel < 6 && onSelectChannel((channel + 1) as ChannelId)}
              aria-label="Next channel"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-200/15 bg-black/40 font-mono text-sm text-stone-300 transition active:scale-95 disabled:opacity-25"
            >
              ›
            </button>
          </div>

          {/* Desktop Main Rotary Dial */}
          <div className="hidden flex-col items-center gap-1.5 md:flex">
            <RotaryDial
              channel={channel}
              powered={powered}
              onSelectChannel={onSelectChannel}
              size="md"
            />
            <span className="font-mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">
              {powered ? "Turn or click dial" : "Standby"}
            </span>
          </div>

          {/* Power & Sound Controls + Retro Speaker Grille */}
          <div className="flex flex-col items-end gap-2 md:w-full md:items-stretch md:gap-3">
            <div className="flex items-center gap-2 md:justify-between">
              <button
                type="button"
                onClick={onTogglePower}
                aria-label={powered ? "Turn TV off" : "Turn TV on"}
                className="flex items-center gap-1.5 rounded-full border border-amber-200/15 bg-black/45 px-3 py-1.5 font-mono text-[10px] tracking-wider text-stone-300 uppercase transition hover:border-amber-200/35 hover:text-white active:scale-95"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: powered ? "#4ade80" : "#f59e0b",
                    boxShadow: powered ? "0 0 6px #4ade80" : "0 0 6px #f59e0b",
                  }}
                />
                {powered ? "On" : "Off"}
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? "Unmute audio" : "Mute audio"}
                className="flex items-center gap-1.5 rounded-full border border-amber-200/15 bg-black/45 px-3 py-1.5 font-mono text-[10px] tracking-wider text-stone-300 uppercase transition hover:border-amber-200/35 hover:text-white active:scale-95"
              >
                <span>{muted ? "Muted" : "Sound"}</span>
              </button>
            </div>

            {/* Vintage Slotted Speaker Grille (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden flex-col gap-1.5 rounded-md border border-black/60 bg-black/35 p-2.5 md:flex"
            >
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="h-1 w-full rounded-full bg-black/80 shadow-[0_1px_0_rgba(255,220,180,0.08)]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Channel Legend Pills (quick jump + current layer cue) */}
      <div
        className={`relative z-20 mt-2.5 flex flex-wrap items-center justify-center gap-1.5 transition-all duration-700 sm:gap-2 md:mt-4 ${
          isVoid ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
        }`}
      >
        {CHANNELS.map((c) => {
          const active = powered && c.id === channel;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectChannel(c.id)}
              className="rounded-full px-2.5 py-1 font-mono text-[11px] tracking-wider transition-all duration-300 sm:px-3"
              style={{
                backgroundColor: active
                  ? "rgba(255,255,255,0.09)"
                  : "rgba(255,255,255,0.02)",
                border: active
                  ? `1px solid ${c.theme.primary}`
                  : "1px solid rgba(255,255,255,0.07)",
                color: active ? c.theme.textAccent : "rgba(214, 211, 209, 0.52)",
              }}
            >
              <span className="opacity-65">{c.roman}.</span> {c.shellLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
