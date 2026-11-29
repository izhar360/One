"use client";

import type { ChannelId } from "@/data/channels";

interface TuneChannelButtonProps {
  channelId: ChannelId;
  label: string;
  accentColor: string;
}

/**
 * Triggers the interactive TV dial on `/` to tune directly to a channel
 * and scrolls smoothly back up to the CRT stage.
 */
export function TuneChannelButton({
  channelId,
  label,
  accentColor,
}: TuneChannelButtonProps) {
  const handleTune = () => {
    window.dispatchEvent(
      new CustomEvent<ChannelId>("one:tune", { detail: channelId })
    );
    document
      .getElementById("dial-stage")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <button
      type="button"
      onClick={handleTune}
      className="cursor-pointer rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] tracking-wider uppercase transition hover:border-white/35 hover:bg-white/[0.08] hover:text-white"
      style={{ color: accentColor }}
    >
      {label}
    </button>
  );
}
