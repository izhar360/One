import type { ChannelId } from "@/data/channels";
import type { AudioSlot, CustomAudioMap } from "@/lib/audioManifest";

interface ChannelSynthRecipe {
  freqs: number[];
  filterHz: number;
  waveform: OscillatorType;
  gain: number;
}

const CHANNEL_RECIPES: Record<ChannelId, ChannelSynthRecipe> = {
  1: { freqs: [110, 164.81], filterHz: 320, waveform: "triangle", gain: 0.045 },
  2: { freqs: [130.81, 196, 233.08], filterHz: 620, waveform: "sine", gain: 0.045 },
  3: { freqs: [146.83, 220, 293.66, 369.99], filterHz: 1100, waveform: "sine", gain: 0.04 },
  4: { freqs: [174.61, 261.63, 349.23], filterHz: 900, waveform: "sine", gain: 0.048 },
  5: { freqs: [196, 293.66, 392, 587.33], filterHz: 1500, waveform: "sine", gain: 0.042 },
  6: { freqs: [], filterHz: 200, waveform: "sine", gain: 0 },
};

interface ActiveBufferLoop {
  channel: ChannelId;
  busGain: GainNode;
  sources: Set<AudioBufferSourceNode>;
  timerId: number | null;
  stopped: boolean;
}

/**
 * Hybrid audio engine for "One":
 * - Decodes custom files from `public/audio/` into Web Audio buffers.
 * - Clips & envelopes `static` into a crisp ~280ms CRT tuning burst regardless of file length.
 * - Seamlessly crossfades channel ambient tracks across loop boundaries for zero-gap repetition.
 * - Falls back to delicate Web Audio synthesis for any unprovided slots.
 */
export class OneSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private customMap: CustomAudioMap = {};
  private muted = false;
  private powered = false;
  private activeChannel: ChannelId = 1;

  // Decoded AudioBuffer cache by URL
  private bufferCache = new Map<string, Promise<AudioBuffer | null>>();

  // Active one-shot static burst handle so rapid flicks replace cleanly
  private activeStaticStopper: (() => void) | null = null;

  // Active looping tracks (supporting smooth crossfades between channels)
  private activeLoops = new Map<ChannelId, ActiveBufferLoop>();
  private synthStopper: (() => void) | null = null;
  private channelRequestToken = 0;

  constructor(customMap: CustomAudioMap) {
    this.customMap = customMap;
  }

  public setCustomMap(customMap: CustomAudioMap) {
    this.customMap = customMap;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, now, 0.08);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private loadBuffer(url: string): Promise<AudioBuffer | null> {
    const existing = this.bufferCache.get(url);
    if (existing) return existing;

    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .catch(() => null);

    this.bufferCache.set(url, promise);
    return promise;
  }

  private preloadAllCustomSounds() {
    const slots: AudioSlot[] = [
      "dial-click",
      "static",
      "power-on",
      "ch1",
      "ch2",
      "ch3",
      "ch4",
      "ch5",
      "ch6",
    ];
    for (const slot of slots) {
      const url = this.customMap[slot];
      if (url) {
        void this.loadBuffer(url);
      }
    }
  }

  public unlock() {
    this.ensureContext();
    this.preloadAllCustomSounds();
  }

  public playPowerOn() {
    this.powered = true;
    this.unlock();
    if (this.muted) return;

    const custom = this.customMap["power-on"];
    if (custom) {
      void this.playOneShotBuffer(custom, 0.65);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(68, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.45);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.75);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  public playPowerOff() {
    this.powered = false;
    this.channelRequestToken++;
    this.stopAllAmbient();
    if (this.muted) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.32);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  public playDialClick() {
    if (this.muted) return;

    const custom = this.customMap["dial-click"];
    if (custom) {
      void this.playOneShotBuffer(custom, 0.72);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.032);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /**
   * Plays a crisp, enveloped CRT static burst (~250-290ms) regardless of
   * how long the underlying `static.*` file happens to be.
   */
  public playStaticBurst(durationMs = 270) {
    if (this.muted) return;

    // Replace any previous static burst immediately on rapid flicks
    if (this.activeStaticStopper) {
      this.activeStaticStopper();
      this.activeStaticStopper = null;
    }

    const custom = this.customMap["static"];
    if (custom) {
      void this.playClippedStaticBuffer(custom, durationMs);
      return;
    }

    this.playSynthStatic(durationMs);
  }

  private async playClippedStaticBuffer(url: string, durationMs: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const buffer = await this.loadBuffer(url);
    if (!buffer) {
      this.playSynthStatic(durationMs);
      return;
    }

    const targetSec = Math.max(0.14, durationMs / 1000);
    // Pick a slight organic offset when the file is long so each flick feels alive
    const maxOffset = Math.max(0, buffer.duration - targetSec - 0.1);
    const startOffset =
      maxOffset > 0.2 ? 0.06 + Math.random() * Math.min(0.6, maxOffset) : 0;
    const playSec = Math.min(targetSec, Math.max(0.08, buffer.duration - startOffset));

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const fadeIn = Math.min(0.025, playSec * 0.15);
    const fadeOutStart = Math.max(fadeIn, playSec - 0.11);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.34, now + fadeIn);
    gain.gain.setValueAtTime(0.34, now + fadeOutStart);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + playSec);

    source.connect(gain);
    gain.connect(this.masterGain);

    source.start(now, startOffset, playSec + 0.02);

    const stopBurst = () => {
      try {
        const stopAt = ctx.currentTime;
        gain.gain.cancelScheduledValues(stopAt);
        gain.gain.setTargetAtTime(0.0001, stopAt, 0.02);
        source.stop(stopAt + 0.06);
      } catch {}
    };

    this.activeStaticStopper = stopBurst;
    source.onended = () => {
      if (this.activeStaticStopper === stopBurst) {
        this.activeStaticStopper = null;
      }
      try {
        source.disconnect();
        gain.disconnect();
      } catch {}
    };
  }

  private playSynthStatic(durationMs: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const seconds = durationMs / 1000;
    const bufferSize = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1850;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + seconds);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + seconds);

    const stopBurst = () => {
      try {
        noise.stop();
      } catch {}
    };
    this.activeStaticStopper = stopBurst;
    noise.onended = () => {
      if (this.activeStaticStopper === stopBurst) {
        this.activeStaticStopper = null;
      }
      try {
        noise.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {}
    };
  }

  private async playOneShotBuffer(url: string, volume: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const buffer = await this.loadBuffer(url);
    if (!buffer) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    source.connect(gain);
    gain.connect(this.masterGain);
    source.start();
    source.onended = () => {
      try {
        source.disconnect();
        gain.disconnect();
      } catch {}
    };
  }

  public setChannelAmbient(channel: ChannelId) {
    this.activeChannel = channel;
    if (!this.powered) return;

    const requestToken = ++this.channelRequestToken;

    // Fade out every other active channel smoothly
    for (const [ch, loop] of this.activeLoops.entries()) {
      if (ch !== channel) {
        this.fadeOutLoop(loop, 0.85);
      }
    }

    const slot = `ch${channel}` as AudioSlot;
    const customUrl = this.customMap[slot];

    if (customUrl) {
      this.stopSynthAmbient();
      void this.startSeamlessChannelLoop(channel, customUrl, requestToken);
      return;
    }

    // Channel 6 defaults to pure stillness when no custom ch6 file is supplied
    if (channel === 6) {
      this.stopSynthAmbient();
      return;
    }

    this.startSynthAmbient(channel);
  }

  /**
   * Plays a custom channel ambient file with sample-accurate overlapping
   * equal-power crossfades so repetition has zero silence gap or click.
   */
  private async startSeamlessChannelLoop(
    channel: ChannelId,
    url: string,
    requestToken: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const buffer = await this.loadBuffer(url);
    if (
      !buffer ||
      !this.powered ||
      requestToken !== this.channelRequestToken ||
      this.activeChannel !== channel
    ) {
      return;
    }

    // If an identical channel loop is already fading out, replace it cleanly
    const existing = this.activeLoops.get(channel);
    if (existing) {
      this.fadeOutLoop(existing, 0.35);
    }

    const busGain = ctx.createGain();
    const now = ctx.currentTime;
    busGain.gain.setValueAtTime(0.0001, now);
    busGain.gain.linearRampToValueAtTime(0.55, now + 0.95);
    busGain.connect(this.masterGain);

    const loopState: ActiveBufferLoop = {
      channel,
      busGain,
      sources: new Set(),
      timerId: null,
      stopped: false,
    };
    this.activeLoops.set(channel, loopState);

    // Trim tiny MP3 encoder leading/trailing padding on longer clips
    const trimEdge = buffer.duration > 3 ? 0.045 : 0;
    const playableDur = Math.max(0.4, buffer.duration - trimEdge * 2);
    const crossfadeSec = Math.min(2.6, Math.max(0.08, playableDur * 0.22));
    const stepSec = Math.max(0.25, playableDur - crossfadeSec);

    const schedulePass = (startAt: number, isFirstPass: boolean) => {
      if (loopState.stopped) return;

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const passGain = ctx.createGain();
      const fadeIn = isFirstPass ? Math.min(0.25, crossfadeSec) : crossfadeSec;

      passGain.gain.setValueAtTime(isFirstPass ? 1 : 0.0001, startAt);
      if (!isFirstPass) {
        passGain.gain.linearRampToValueAtTime(1, startAt + fadeIn);
      }

      const fadeOutStart = startAt + playableDur - crossfadeSec;
      passGain.gain.setValueAtTime(1, fadeOutStart);
      passGain.gain.linearRampToValueAtTime(0.0001, startAt + playableDur);

      source.connect(passGain);
      passGain.connect(busGain);

      loopState.sources.add(source);
      source.start(startAt, trimEdge, playableDur + 0.03);
      source.onended = () => {
        loopState.sources.delete(source);
        try {
          source.disconnect();
          passGain.disconnect();
        } catch {}
      };

      const nextStartAt = startAt + stepSec;
      const delayMs = Math.max(
        30,
        (nextStartAt - ctx.currentTime - 0.18) * 1000
      );

      loopState.timerId = window.setTimeout(() => {
        if (!loopState.stopped) {
          schedulePass(Math.max(ctx.currentTime + 0.02, nextStartAt), false);
        }
      }, delayMs);
    };

    schedulePass(ctx.currentTime + 0.02, true);
  }

  private fadeOutLoop(loop: ActiveBufferLoop, fadeSec: number) {
    if (loop.stopped) return;
    loop.stopped = true;
    this.activeLoops.delete(loop.channel);

    if (loop.timerId !== null) {
      window.clearTimeout(loop.timerId);
      loop.timerId = null;
    }

    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    loop.busGain.gain.cancelScheduledValues(now);
    loop.busGain.gain.setValueAtTime(Math.max(0.0001, loop.busGain.gain.value), now);
    loop.busGain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);

    window.setTimeout(() => {
      for (const src of loop.sources) {
        try {
          src.stop();
          src.disconnect();
        } catch {}
      }
      loop.sources.clear();
      try {
        loop.busGain.disconnect();
      } catch {}
    }, fadeSec * 1000 + 80);
  }

  private startSynthAmbient(channel: ChannelId) {
    this.stopSynthAmbient();
    const recipe = CHANNEL_RECIPES[channel];
    if (recipe.freqs.length === 0) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(recipe.gain, now + 1.1);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(recipe.filterHz, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.12 + channel * 0.02;
    lfoGain.gain.value = recipe.filterHz * 0.25;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    const oscs: OscillatorNode[] = [];
    recipe.freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = recipe.waveform;
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, now);
      osc.connect(filter);
      osc.start(now);
      oscs.push(osc);
    });

    filter.connect(bus);
    bus.connect(this.masterGain);

    this.synthStopper = () => {
      const stopNow = ctx.currentTime;
      bus.gain.cancelScheduledValues(stopNow);
      bus.gain.setTargetAtTime(0.0001, stopNow, 0.28);
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {}
        });
        try {
          lfo.stop();
          lfo.disconnect();
          filter.disconnect();
          bus.disconnect();
        } catch {}
      }, 950);
    };
  }

  private stopSynthAmbient() {
    if (this.synthStopper) {
      const fn = this.synthStopper;
      this.synthStopper = null;
      fn();
    }
  }

  private stopAllAmbient() {
    this.stopSynthAmbient();
    for (const loop of Array.from(this.activeLoops.values())) {
      this.fadeOutLoop(loop, 0.45);
    }
  }

  public dispose() {
    if (this.activeStaticStopper) {
      this.activeStaticStopper();
      this.activeStaticStopper = null;
    }
    this.stopAllAmbient();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
