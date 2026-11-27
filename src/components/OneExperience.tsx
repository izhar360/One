"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CHANNELS, type ChannelId } from "@/data/channels";
import type { CustomAudioMap } from "@/lib/audioManifest";
import { OneSoundEngine } from "@/lib/soundEngine";
import { RetroTV } from "@/components/RetroTV";
import { EssenceDrawer } from "@/components/EssenceDrawer";

interface OneExperienceProps {
  customAudioMap: CustomAudioMap;
}

export function OneExperience({ customAudioMap }: OneExperienceProps) {
  const [powered, setPowered] = useState(false);
  const [channel, setChannel] = useState<ChannelId>(1);
  const [flickToken, setFlickToken] = useState(0);
  const [muted, setMuted] = useState(false);
  const [essenceOpen, setEssenceOpen] = useState(false);
  const [voidHintVisible, setVoidHintVisible] = useState(false);

  const soundRef = useRef<OneSoundEngine | null>(null);

  useEffect(() => {
    const engine = new OneSoundEngine(customAudioMap);
    soundRef.current = engine;
    return () => {
      engine.dispose();
      soundRef.current = null;
    };
  }, [customAudioMap]);

  const handleTogglePower = useCallback(() => {
    const engine = soundRef.current;
    engine?.unlock();

    const next = !powered;
    setPowered(next);
    if (next) {
      if (channel === 6) setVoidHintVisible(false);
      engine?.playPowerOn();
      engine?.setChannelAmbient(channel);
    } else {
      setVoidHintVisible(false);
      setEssenceOpen(false);
      engine?.playPowerOff();
    }
  }, [powered, channel]);

  const handleSelectChannel = useCallback(
    (nextChannel: ChannelId) => {
      const engine = soundRef.current;
      engine?.unlock();
      setVoidHintVisible(false);

      if (!powered) {
        setPowered(true);
        setChannel(nextChannel);
        setFlickToken((t) => t + 1);
        engine?.playPowerOn();
        engine?.setChannelAmbient(nextChannel);
        return;
      }

      if (nextChannel === channel) return;
      setChannel(nextChannel);
      setFlickToken((t) => t + 1);
      engine?.playDialClick();
      engine?.playStaticBurst(nextChannel === 6 ? 160 : 230);
      engine?.setChannelAmbient(nextChannel);
    },
    [powered, channel]
  );

  const handleToggleMute = useCallback(() => {
    const engine = soundRef.current;
    engine?.unlock();
    const next = !muted;
    setMuted(next);
    engine?.setMuted(next);
  }, [muted]);

  // In Channel 6 (The Void), keep screen completely free of UI until user moves/taps, then auto-hide again
  useEffect(() => {
    if (!(powered && channel === 6)) {
      return;
    }

    let hideTimer: number | null = null;

    const revealTemporarily = () => {
      setVoidHintVisible(true);
      if (hideTimer !== null) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        setVoidHintVisible(false);
      }, 2600);
    };

    window.addEventListener("pointermove", revealTemporarily, { passive: true });
    window.addEventListener("pointerdown", revealTemporarily, { passive: true });
    window.addEventListener("touchstart", revealTemporarily, { passive: true });

    return () => {
      if (hideTimer !== null) window.clearTimeout(hideTimer);
      window.removeEventListener("pointermove", revealTemporarily);
      window.removeEventListener("pointerdown", revealTemporarily);
      window.removeEventListener("touchstart", revealTemporarily);
    };
  }, [powered, channel]);

  // Keyboard shortcuts for effortless exploration on desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key >= "1" && e.key <= "6") {
        handleSelectChannel(Number(e.key) as ChannelId);
      } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        if (powered && channel < 6) {
          handleSelectChannel((channel + 1) as ChannelId);
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        if (powered && channel > 1) {
          handleSelectChannel((channel - 1) as ChannelId);
        }
      } else if (e.key === "p" || e.key === "P") {
        handleTogglePower();
      } else if (e.key === "m" || e.key === "M") {
        handleToggleMute();
      } else if ((e.key === "?" || e.key === "i" || e.key === "I") && powered) {
        setEssenceOpen((o) => !o);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [powered, channel, handleSelectChannel, handleTogglePower, handleToggleMute]);

  const activeDef = CHANNELS[channel - 1];
  const isVoid = powered && channel === 6;

  return (
    <main
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#04040a] text-stone-100 transition-colors duration-1000"
      style={{
        backgroundColor: isVoid ? "#010104" : "#05050b",
      }}
    >
      {/* Top Minimal Sanctuary Header ("one") — fades away completely in Channel 6 */}
      <header
        className={`relative z-30 flex w-full items-center justify-between px-4 py-2.5 transition-all duration-1000 sm:px-8 sm:py-5 ${
          isVoid ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-2xl font-normal tracking-[0.2em] text-stone-100 lowercase sm:text-3xl">
            one
          </span>
          <span className="hidden font-mono text-[10px] tracking-[0.22em] text-stone-500 uppercase sm:inline">
            01 · The Dial
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleMute}
            className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] tracking-wider text-stone-300 backdrop-blur-sm transition hover:border-white/25 hover:text-white"
          >
            {muted ? "Sound: Off" : "Sound: On"}
          </button>
        </div>
      </header>

      {/* Center Stage: The Retro-Cosmic Television */}
      <section className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center py-2">
        <RetroTV
          powered={powered}
          channel={channel}
          flickToken={flickToken}
          muted={muted}
          onTogglePower={handleTogglePower}
          onSelectChannel={handleSelectChannel}
          onToggleMute={handleToggleMute}
          onOpenEssence={() => setEssenceOpen(true)}
        />
      </section>

      {/* Quiet Footer Cue (fades in Void) */}
      <footer
        className={`relative z-30 flex w-full items-center justify-center px-6 py-4 text-center transition-opacity duration-1000 ${
          isVoid ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <p className="font-mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">
          {powered
            ? `${activeDef.subtitle} · turn dial or tap ? to explore this layer`
            : "turn on the set · flick through six layers of identity"}
        </p>
      </footer>

      {/* Channel 6 (The Void): Auto-hiding whisper-quiet controls so nothing breaks gazing into stillness */}
      {isVoid && (
        <div
          className={`fixed inset-x-0 bottom-6 z-40 flex items-center justify-center transition-opacity duration-700 ${
            voidHintVisible || essenceOpen
              ? "opacity-55 hover:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => handleSelectChannel(5)}
              aria-label="Return to Channel 5"
              className="rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-slate-300 uppercase transition hover:bg-white/10 hover:text-white"
            >
              ↓ Ch 5
            </button>
            <button
              type="button"
              onClick={() => setEssenceOpen(true)}
              aria-label="About The Void"
              className="flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              ?
            </button>
          </div>
        </div>
      )}

      {/* Channel-Specific "?" Panel (shows only the active ON channel) */}
      <EssenceDrawer
        open={essenceOpen}
        channel={channel}
        onClose={() => setEssenceOpen(false)}
      />
    </main>
  );
}
