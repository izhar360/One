"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { CHANNELS, type ChannelId } from "@/data/channels";
import type { CustomAudioMap } from "@/lib/audioManifest";
import { OneSoundEngine } from "@/lib/soundEngine";
import { RetroTV } from "@/components/RetroTV";
import { EssenceDrawer } from "@/components/EssenceDrawer";

interface OneExperienceProps {
  customAudioMap: CustomAudioMap;
  fieldGuide?: React.ReactNode;
}

function ChannelQuerySync() {
  const searchParams = useSearchParams();
  const chParam = searchParams.get("ch");

  useEffect(() => {
    const parsed = Number(chParam);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 6) return;

    // Defer via microtask so parent mount effects (listener + sound engine) attach first.
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        window.dispatchEvent(
          new CustomEvent<ChannelId>("one:tune", { detail: parsed as ChannelId })
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [chParam]);

  return null;
}

export function OneExperience({
  customAudioMap,
  fieldGuide,
}: OneExperienceProps) {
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

  // Listen for external tune requests (e.g. Field Guide buttons or /?ch=N deep-links)
  useEffect(() => {
    const onTune = (event: Event) => {
      const custom = event as CustomEvent<ChannelId>;
      const target = custom.detail;
      if (target >= 1 && target <= 6) {
        handleSelectChannel(target);
      }
    };

    window.addEventListener("one:tune", onTune);
    return () => window.removeEventListener("one:tune", onTune);
  }, [handleSelectChannel]);

  const activeDef = CHANNELS[channel - 1];
  const isVoid = powered && channel === 6;

  return (
    <main
      className="relative flex w-full flex-col overflow-x-hidden bg-[#04040a] text-stone-100 transition-colors duration-1000"
      style={{
        backgroundColor: isVoid ? "#010104" : "#05050b",
      }}
    >
      <Suspense fallback={null}>
        <ChannelQuerySync />
      </Suspense>

      <div
        id="dial-stage"
        className="relative flex min-h-dvh w-full flex-col justify-between"
      >
        {/* Top Minimal Sanctuary Header ("one") — fades away completely in Channel 6 */}
        <header
          className={`relative z-30 flex w-full items-center justify-between px-4 py-2 transition-all duration-1000 sm:px-8 sm:py-5 ${
            isVoid ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div className="flex items-baseline gap-2.5 sm:gap-3">
            <span className="font-serif text-2xl font-normal tracking-[0.2em] text-stone-100 lowercase sm:text-3xl">
              one
            </span>
            <span className="font-mono text-[9px] tracking-[0.18em] text-stone-500 uppercase sm:text-[10px] sm:tracking-[0.22em]">
              The Dial · Ram Dass
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleMute}
              className="cursor-pointer rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-wider text-stone-300 backdrop-blur-sm transition hover:border-white/25 hover:text-white sm:text-[11px]"
            >
              {muted ? "Sound: Off" : "Sound: On"}
            </button>
          </div>
        </header>

        {/* Center Stage: The Retro-Cosmic Television */}
        <section className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center py-1 sm:py-2">
          <RetroTV
            powered={powered}
            channel={channel}
            flickToken={flickToken}
            onTogglePower={handleTogglePower}
            onSelectChannel={handleSelectChannel}
            onOpenEssence={() => setEssenceOpen(true)}
          />
        </section>

        {/* Quiet Footer Cue (fades in Void) */}
        <footer
          className={`relative z-30 flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-3 text-center transition-opacity duration-1000 sm:px-6 sm:py-4 ${
            isVoid ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <p className="font-mono text-[10px] tracking-[0.16em] text-stone-500 uppercase sm:tracking-[0.2em]">
            {powered
              ? `${activeDef.subtitle} · turn dial or tap ? Meaning`
              : "6 layers of awareness · tap a channel or turn on"}
          </p>
          {fieldGuide && (
            <a
              href="#channels-guide"
              className="font-mono text-[10px] tracking-[0.16em] text-stone-400 underline-offset-4 transition hover:text-stone-200 hover:underline uppercase"
            >
              Read guide ↓
            </a>
          )}
        </footer>
      </div>

      {/* Crawlable Below-the-Fold Field Guide (hidden only during Channel 6 Void stillness) */}
      {fieldGuide && (
        <div
          className={
            isVoid
              ? "pointer-events-none max-h-0 overflow-hidden opacity-0"
              : "opacity-100 transition-opacity duration-700"
          }
        >
          {fieldGuide}
        </div>
      )}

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
