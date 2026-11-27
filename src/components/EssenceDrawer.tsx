"use client";

import React, { useEffect } from "react";
import { CHANNELS, type ChannelId } from "@/data/channels";

interface EssenceDrawerProps {
  open: boolean;
  channel: ChannelId;
  onClose: () => void;
}

/**
 * Channel-specific "?" panel showing the plain meaning, playful Ram Dass twist,
 * and rich lecture excerpts strictly for whichever channel is currently ON.
 */
export function EssenceDrawer({ open, channel, onClose }: EssenceDrawerProps) {
  const def = CHANNELS[channel - 1];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${def.code} ${def.name} Guide`}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-md sm:items-center sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative max-h-[86dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/12 bg-[#0a0912]/95 p-5 text-stone-200 shadow-2xl sm:p-7"
        style={{
          boxShadow: `0 24px 70px rgba(0,0,0,0.85), 0 0 45px ${def.theme.glow}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p
              className="font-mono text-[11px] tracking-[0.22em] uppercase"
              style={{ color: def.theme.textAccent }}
            >
              {def.code} · {def.inTime ? "Inside Time" : "Beyond Time"}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-normal tracking-wide text-stone-100 sm:text-3xl">
              {def.name}{" "}
              <span className="text-lg italic text-stone-400">
                — {def.subtitle}
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close channel guide"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-sm text-stone-400 transition hover:border-white/30 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Plain-language meaning */}
        <div className="mt-5 space-y-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">
              What you&apos;re tuned into
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-200 sm:text-[15px]">
              {def.plainMeaning}
            </p>
          </div>

          {/* Playful Ram Dass humor & trap insight */}
          <div className="rounded-xl border border-white/8 bg-white/[0.03] p-4">
            <p
              className="font-mono text-[10px] tracking-[0.2em] uppercase"
              style={{ color: def.theme.textAccent }}
            >
              The cosmic joke on this channel
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-300">
              {def.playfulTwist}
            </p>
          </div>

          {/* Curated lecture passages for THIS channel only */}
          <div className="space-y-3 pt-1">
            <p className="font-mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">
              From the lecture
            </p>
            {def.ramDassQuotes.map((quote, idx) => (
              <blockquote
                key={idx}
                className="border-l-2 pl-4 font-serif text-[16px] italic leading-relaxed text-stone-200/95 sm:text-[17px]"
                style={{ borderColor: def.theme.primary }}
              >
                “{quote}”
              </blockquote>
            ))}
            <p className="pt-1 font-mono text-[10px] tracking-[0.18em] text-stone-500 uppercase">
              — Ram Dass · Channels of Consciousness
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
