"use client";

import React, { useEffect, useRef, useState } from "react";
import { CHANNELS, type ChannelId } from "@/data/channels";
import { ChannelCanvas } from "@/components/ChannelCanvas";
import { RotaryDial } from "@/components/RotaryDial";

interface RetroTVProps {
  powered: boolean;
  channel: ChannelId;
  flickToken: number;
  onTogglePower: () => void;
  onSelectChannel: (ch: ChannelId) => void;
  onOpenEssence: () => void;
}

function PowerButton({
  powered,
  onClick,
  size = "md",
}: {
  powered: boolean;
  onClick: () => void;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  const ledColor = powered ? "#4ade80" : "#f59e0b";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={powered ? "Turn TV off" : "Turn TV on"}
      aria-pressed={powered}
      title={powered ? "Turn TV off" : "Turn TV on"}
      className={`group relative flex ${dim} shrink-0 cursor-pointer items-center justify-center rounded-full border border-amber-200/20 bg-black/55 text-stone-300 shadow-[inset_0_1px_1px_rgba(255,235,205,0.14),0_4px_12px_rgba(0,0,0,0.6)] transition hover:border-amber-200/40 hover:text-white active:scale-95`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 transition-colors duration-300"
        style={{
          color: powered ? "#e7e5e4" : "#d6b892",
          filter: powered ? `drop-shadow(0 0 6px ${ledColor})` : "none",
        }}
        aria-hidden="true"
      >
        <path d="M12 3v8" />
        <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
      </svg>
      <span
        aria-hidden="true"
        className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border border-black/80 transition-all duration-300"
        style={{
          backgroundColor: ledColor,
          boxShadow: `0 0 8px ${ledColor}`,
        }}
      />
    </button>
  );
}

export function RetroTV({
  powered,
  channel,
  flickToken,
  onTogglePower,
  onSelectChannel,
  onOpenEssence,
}: RetroTVProps) {
  const def = CHANNELS[channel - 1];
  const isVoid = powered && channel === 6;
  const isOne = powered && channel === 5;
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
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
      swipeStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!powered || swipeStartRef.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeStartRef.current.x;
    const dy = e.changedTouches[0].clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    // Ignore diagonal/vertical page scrolls so scrolling down to the guide doesn't flip channels
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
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
            className={`relative h-[44dvh] min-h-[260px] max-h-[420px] w-full overflow-hidden rounded-[20px] border-2 transition-all duration-1000 sm:h-[50dvh] sm:max-h-[480px] md:h-auto md:min-h-0 md:max-h-none md:aspect-[16/11] md:rounded-[26px] ${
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
                  : "inset 0 0 28px rgba(0,0,0,0.7)",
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
              style={{ opacity: powered ? Math.min(0.22, cabinetOpacity * 0.22) : 0.15 }}
            />

            {/* Curved glass specular reflection & gentle barrel vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[20px] transition-opacity duration-700 md:rounded-[26px]"
              style={{
                opacity: cabinetOpacity,
                background:
                  "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.05) 0%, transparent 45%), radial-gradient(circle at 50% 50%, transparent 68%, rgba(0,0,0,0.36) 100%)",
              }}
            />

            {/* Power-Off Standby Invitation (clear context for newcomers without breaking the spell) */}
            {!powered && (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-5 py-4 text-center sm:p-6">
                <p className="font-mono text-[9px] tracking-[0.22em] text-amber-200/70 uppercase sm:text-[10px]">
                  Inspired by Ram Dass · Channels of Consciousness
                </p>
                <p className="mt-2 font-serif text-xl tracking-wide text-stone-100 sm:mt-2.5 sm:text-3xl">
                  Picture someone. Now turn the dial.
                </p>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-stone-300/85 sm:mt-2.5 sm:text-[13px]">
                  Six interactive channels of perception — peeling back the
                  layers from outer body and passing thoughts to soul, oneness,
                  and pure stillness.
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePower();
                  }}
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-200/35 bg-amber-500/15 px-5 py-2 font-mono text-[10px] tracking-[0.22em] text-amber-100 uppercase shadow-[0_0_24px_rgba(232,148,86,0.22)] transition hover:border-amber-200/55 hover:bg-amber-500/25 active:scale-95 sm:mt-5"
                >
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300 shadow-[0_0_8px_#fbbf24]" />
                  Turn Set On
                </button>
                <span className="mt-2.5 hidden font-mono text-[9px] tracking-[0.18em] text-stone-500 uppercase sm:inline">
                  Drag dial, tap 1–6, or press ? anytime to read the meaning
                </span>
              </div>
            )}

            {/* Minimal Vintage OSD Channel Readout (Top) */}
            {powered && !isVoid && (
              <div className="pointer-events-none absolute top-3 right-3.5 left-3.5 flex items-center justify-between sm:top-4 sm:right-5 sm:left-5">
                <span
                  className="font-mono text-[10px] tracking-[0.18em] uppercase transition-colors duration-500 sm:text-[11px] sm:tracking-[0.2em]"
                  style={{
                    color: def.theme.textAccent,
                    textShadow: `0 0 12px ${def.theme.primary}`,
                    opacity: 0.9,
                  }}
                >
                  {def.code} · {def.name}
                </span>
                <span className="font-mono text-[9px] tracking-widest text-stone-400/75 uppercase sm:text-[10px]">
                  {def.inTime ? "in time" : "timeless"}
                </span>
              </div>
            )}

            {/* Whispered Single-Line Story Cue + Clear Channel Guide Button */}
            {powered && !isVoid && (
              <div className="pointer-events-none absolute right-3.5 bottom-3 left-3.5 flex items-end justify-between gap-2.5 sm:right-5 sm:bottom-4 sm:left-5 sm:gap-3">
                <p className="max-w-md font-serif text-xs italic leading-snug text-stone-200/90 drop-shadow sm:text-base">
                  {def.whisper}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenEssence();
                  }}
                  aria-label={`Read meaning and quotes for ${def.name}`}
                  className="pointer-events-auto flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-black/55 px-2.5 py-1 font-mono text-[10px] tracking-wider text-stone-100 uppercase backdrop-blur-sm transition hover:border-white/50 hover:bg-black/75 hover:text-white"
                >
                  <span>?</span>
                  <span className="hidden sm:inline">Meaning</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT (Desktop) / BOTTOM (Mobile): Tactile Retro Control Console */}
        <div
          className={`relative z-10 flex flex-row items-center justify-between gap-2 border-t border-amber-200/10 px-3.5 py-2.5 transition-opacity duration-1000 md:w-56 md:flex-col md:justify-between md:gap-3 md:border-t-0 md:border-l md:px-5 md:py-6 ${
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

          {/* Mobile Console: Compact Nixie + Prev/Dial/Next + Icon-only Power Switch */}
          <div className="flex w-full items-center justify-between gap-2 md:hidden">
            <div className="flex min-w-[42px] flex-col items-center rounded-lg border border-black/80 bg-[#080706] px-2.5 py-1.5 shadow-inner">
              <span className="font-mono text-[8px] tracking-widest text-stone-500 uppercase">
                Ch
              </span>
              <span
                className="mt-0.5 font-mono text-sm font-semibold leading-none tracking-wider transition-colors duration-300"
                style={{
                  color: powered ? def.theme.textAccent : "#332a24",
                  textShadow: powered ? `0 0 10px ${def.theme.primary}` : "none",
                }}
              >
                {powered ? `0${channel}` : "--"}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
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

            <PowerButton powered={powered} onClick={onTogglePower} size="sm" />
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
              {powered ? "Turn or click dial" : "Click to start"}
            </span>
          </div>

          {/* Desktop Hardware Footer: Icon-Only Power Switch + Vintage Speaker Grille */}
          <div className="hidden w-full items-center gap-3 md:flex">
            <PowerButton powered={powered} onClick={onTogglePower} size="md" />

            <div
              aria-hidden="true"
              className="flex flex-1 flex-col gap-1.5 rounded-md border border-black/60 bg-black/35 p-2.5"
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

      {/* Bottom Channel Legend Pills (symmetric 3x2 preset pad on mobile, single row on larger screens) */}
      <div
        className={`relative z-20 mt-2.5 grid w-full max-w-md grid-cols-3 gap-1.5 transition-all duration-700 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-2 md:mt-4 ${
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
              className="cursor-pointer rounded-full px-2 py-1.5 text-center font-mono text-[10px] tracking-wider transition-all duration-300 sm:px-3 sm:py-1 sm:text-[11px]"
              style={{
                backgroundColor: active
                  ? "rgba(255,255,255,0.09)"
                  : "rgba(255,255,255,0.02)",
                border: active
                  ? `1px solid ${c.theme.primary}`
                  : "1px solid rgba(255,255,255,0.07)",
                color: active ? c.theme.textAccent : "rgba(214, 211, 209, 0.56)",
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
