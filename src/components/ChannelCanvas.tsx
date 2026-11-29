"use client";

import React, { useEffect, useRef } from "react";
import {
  BODY_ECHOES,
  CHANNELS,
  MIND_THOUGHTS,
  ZODIAC_ARCHETYPES,
  type ChannelId,
} from "@/data/channels";

interface ChannelCanvasProps {
  powered: boolean;
  channel: ChannelId;
  /** Increments on each dial flick to trigger a brief authentic CRT static burst */
  flickToken: number;
  /** True when rendering the full-viewport layer (Ch 5-6) so focal point aligns with CRT glass */
  fullViewport?: boolean;
  /** Normalized (0..1) viewport coordinates of the CRT screen center */
  focalCenter?: { x: number; y: number };
  /** Measured pixel size of the CRT screen so Ch 5 mandala scales cleanly inside it */
  crtSize?: { w: number; h: number };
  /** True when user clicks/drags on canvas to emit an interactive ripple */
  onCanvasTap?: () => void;
  /** Optional className for sizing */
  className?: string;
}

interface DustParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

interface MindParticle {
  angle: number;
  radiusRatio: number;
  speed: number;
  size: number;
  moodOffset: number;
}

interface PasserBy {
  xNorm: number;
  speed: number;
  heightScale: number;
  widthScale: number;
  alpha: number;
}

interface RippleWave {
  x: number;
  y: number;
  bornAt: number;
  strength: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Draws a sculpted human bust/figure silhouette whose proportions smoothly morph
 * across ectomorph, mesomorph, and endomorph contours.
 */
function traceBodyPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  morphPhase: number
) {
  // morphPhase cycles seamlessly across 3 body archetypes
  const widthFactor =
    1 + 0.24 * Math.sin(morphPhase) + 0.08 * Math.cos(morphPhase * 2);
  const heightFactor = 1 - 0.08 * Math.sin(morphPhase);
  const shoulderW = 54 * scale * widthFactor;
  const waistW = 36 * scale * (widthFactor * 1.06);
  const hipW = 50 * scale * (1 + 0.28 * Math.sin(morphPhase + 1.1));
  const headR = 23 * scale * (0.94 + 0.08 * Math.cos(morphPhase));
  const headY = cy - 92 * scale * heightFactor;

  ctx.beginPath();
  // Head
  ctx.arc(cx, headY, headR, 0, Math.PI * 2);

  // Torso / Shoulders silhouette
  const neckY = headY + headR + 5 * scale;
  const shoulderY = neckY + 14 * scale;
  const waistY = cy + 16 * scale * heightFactor;
  const bottomY = cy + 110 * scale * heightFactor;

  ctx.moveTo(cx - 11 * scale, neckY);
  ctx.bezierCurveTo(
    cx - 18 * scale,
    shoulderY,
    cx - shoulderW,
    shoulderY - 2 * scale,
    cx - shoulderW,
    shoulderY + 26 * scale
  );
  ctx.bezierCurveTo(
    cx - shoulderW * 0.96,
    shoulderY + 62 * scale,
    cx - waistW,
    waistY - 12 * scale,
    cx - waistW,
    waistY
  );
  ctx.bezierCurveTo(
    cx - waistW * 1.02,
    waistY + 18 * scale,
    cx - hipW,
    bottomY - 28 * scale,
    cx - hipW * 0.88,
    bottomY
  );
  ctx.lineTo(cx + hipW * 0.88, bottomY);
  ctx.bezierCurveTo(
    cx + hipW,
    bottomY - 28 * scale,
    cx + waistW * 1.02,
    waistY + 18 * scale,
    cx + waistW,
    waistY
  );
  ctx.bezierCurveTo(
    cx + waistW,
    waistY - 12 * scale,
    cx + shoulderW * 0.96,
    shoulderY + 62 * scale,
    cx + shoulderW,
    shoulderY + 26 * scale
  );
  ctx.bezierCurveTo(
    cx + shoulderW,
    shoulderY - 2 * scale,
    cx + 18 * scale,
    shoulderY,
    cx + 11 * scale,
    neckY
  );
}

export function ChannelCanvas({
  powered,
  channel,
  flickToken,
  fullViewport = false,
  focalCenter,
  crtSize,
  onCanvasTap,
  className = "",
}: ChannelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    powered,
    fullViewport,
    focalX: focalCenter?.x ?? 0.5,
    focalY: focalCenter?.y ?? 0.5,
    crtW: crtSize?.w ?? 0,
    crtH: crtSize?.h ?? 0,
    targetChannel: channel as number,
    smoothChannel: channel as number,
    powerLevel: powered ? 1 : 0,
    staticBurst: 0,
    lastFlickToken: flickToken,
    pointerX: 0.5,
    pointerY: 0.5,
    pointerActive: false,
    pointerSpeed: 0,
    selectedZodiac: 6, // Libra (mentioned in Ram Dass lecture)
    zodiacPinnedUntil: 0,
  });

  const pendingSizeRef = useRef<{ w: number; h: number; dpr: number } | null>(null);
  const ripplesRef = useRef<RippleWave[]>([]);

  useEffect(() => {
    stateRef.current.powered = powered;
    stateRef.current.fullViewport = fullViewport;
    if (focalCenter) {
      stateRef.current.focalX = focalCenter.x;
      stateRef.current.focalY = focalCenter.y;
    }
    if (crtSize) {
      stateRef.current.crtW = crtSize.w;
      stateRef.current.crtH = crtSize.h;
    }
    stateRef.current.targetChannel = channel;
    if (flickToken !== stateRef.current.lastFlickToken) {
      stateRef.current.lastFlickToken = flickToken;
      stateRef.current.staticBurst = 1.0;
    }
  }, [powered, fullViewport, focalCenter, crtSize, channel, flickToken]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    // Initialize deterministic-feeling ambient dust & particles once on client mount
    const dust: DustParticle[] = Array.from({ length: 72 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41 + 17) % 100) / 100,
      r: 0.6 + ((i * 19) % 16) / 10,
      vx: (((i % 7) - 3) * 0.00018) || 0.00012,
      vy: (((i % 5) - 2) * 0.00014) - 0.00008,
      phase: i * 0.7,
    }));

    const mindParticles: MindParticle[] = Array.from({ length: 56 }, (_, i) => ({
      angle: (i / 56) * Math.PI * 2,
      radiusRatio: 0.28 + ((i * 29) % 72) / 100,
      speed: (i % 2 === 0 ? 1 : -1) * (0.45 + ((i * 13) % 10) * 0.08),
      size: 1.3 + (i % 4) * 0.7,
      moodOffset: i * 0.43,
    }));

    const passers: PasserBy[] = Array.from({ length: 6 }, (_, i) => ({
      xNorm: (i * 0.22) % 1.2 - 0.1,
      speed: 0.032 + (i % 3) * 0.015,
      heightScale: 0.48 + (i % 3) * 0.11,
      widthScale: 0.8 + (i % 4) * 0.18,
      alpha: 0.18 + (i % 3) * 0.05,
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const syncPendingSize = () => {
      const pending = pendingSizeRef.current;
      if (!pending) return;
      const targetW = Math.floor(pending.w * pending.dpr);
      const targetH = Math.floor(pending.h * pending.dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${pending.w}px`;
        canvas.style.height = `${pending.h}px`;
      }
      pendingSizeRef.current = null;
    };

    const queueResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      pendingSizeRef.current = { w, h, dpr };
    };

    queueResize();
    syncPendingSize();
    const ro = new ResizeObserver(queueResize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const drawCosmicBackdrop = (
      w: number,
      h: number,
      t: number,
      smoothCh: number,
      powerLvl: number
    ) => {
      const idxLow = clamp(Math.floor(smoothCh) - 1, 0, 5);
      const idxHigh = clamp(Math.ceil(smoothCh) - 1, 0, 5);
      const frac = smoothCh - Math.floor(smoothCh);

      // Deep space gradient
      const bgGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        Math.min(w, h) * 0.05,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.78
      );

      if (powerLvl < 0.02) {
        ctx.fillStyle = "#040408";
        ctx.fillRect(0, 0, w, h);
        return;
      }

      const voidFade = clamp(1 - Math.max(0, smoothCh - 5.25) / 0.75, 0.08, 1);
      const lowTheme = CHANNELS[idxLow].theme;
      const highTheme = CHANNELS[idxHigh].theme;

      bgGrad.addColorStop(0, frac < 0.5 ? lowTheme.bgFrom : highTheme.bgFrom);
      bgGrad.addColorStop(1, frac < 0.5 ? lowTheme.bgTo : highTheme.bgTo);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft central nebula bloom aligned with CRT glass center when full-viewport
      const nCx = stateRef.current.fullViewport ? w * stateRef.current.focalX : w * 0.5;
      const nCy = stateRef.current.fullViewport ? h * stateRef.current.focalY : h * 0.46;
      const nebula = ctx.createRadialGradient(
        nCx,
        nCy,
        0,
        nCx,
        nCy,
        Math.min(w, h) * 0.52
      );
      nebula.addColorStop(0, lowTheme.glow);
      nebula.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = 0.65 * powerLvl * voidFade;
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // Cosmic dust field
      ctx.save();
      for (const p of dust) {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        const twinkle = 0.35 + 0.65 * Math.sin(t * 1.3 + p.phase);
        ctx.fillStyle = `rgba(226, 232, 240, ${(0.18 * twinkle * powerLvl * voidFade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // ------------------------------------------------------------------
    // CHANNEL 1: PHYSICAL BODY
    // ------------------------------------------------------------------
    const drawChannel1Body = (
      w: number,
      h: number,
      t: number,
      dt: number,
      weight: number
    ) => {
      if (weight <= 0.01) return;
      const cx = w * 0.5 + (stateRef.current.pointerX - 0.5) * 18;
      const cy = h * 0.45 + (stateRef.current.pointerY - 0.5) * 10;
      const baseScale = Math.min(w, h) / 425;
      const heartbeat = 1 + 0.018 * Math.pow(Math.max(0, Math.sin(t * 3.8)), 6);

      ctx.save();
      ctx.globalAlpha = weight;

      // Passing silhouettes in background ("standing on the corner watching people go by")
      for (const p of passers) {
        p.xNorm += p.speed * dt;
        if (p.xNorm > 1.2) p.xNorm = -0.2;
        ctx.save();
        ctx.globalAlpha = weight * p.alpha;
        traceBodyPath(
          ctx,
          p.xNorm * w,
          h * 0.69,
          baseScale * p.heightScale,
          p.widthScale * 2.1
        );
        ctx.fillStyle = "rgba(232, 148, 86, 0.5)";
        ctx.fill();
        ctx.restore();
      }

      // Time ring around body (Channel 1-4 exist inside time)
      const ringR = 132 * baseScale;
      ctx.save();
      ctx.strokeStyle = "rgba(246, 201, 137, 0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy - 8 * baseScale, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Ticking arc
      const tickAngle = (t * 0.55) % (Math.PI * 2);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const inner = i % 6 === 0 ? ringR - 6 : ringR - 3;
        ctx.strokeStyle =
          Math.abs(a - tickAngle) < 0.3
            ? "rgba(246, 201, 137, 0.85)"
            : "rgba(246, 201, 137, 0.28)";
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy - 8 * baseScale + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * ringR, cy - 8 * baseScale + Math.sin(a) * ringR);
        ctx.stroke();
      }
      ctx.restore();

      // Morphing physical form contours (ectomorph / mesomorph / endomorph)
      const morphPhase = t * 0.72;
      for (let layer = 5; layer >= 0; layer--) {
        const layerScale = baseScale * heartbeat * (0.64 + layer * 0.08);
        ctx.save();
        traceBodyPath(ctx, cx, cy, layerScale, morphPhase);
        ctx.strokeStyle =
          layer === 5
            ? "rgba(250, 214, 160, 0.96)"
            : `rgba(232, 148, 86, ${(0.22 + layer * 0.09).toFixed(2)})`;
        ctx.lineWidth = layer === 5 ? 2.2 : 1.15;
        ctx.stroke();
        if (layer === 5) {
          ctx.fillStyle = "rgba(232, 148, 86, 0.11)";
          ctx.fill();
        }
        ctx.restore();
      }

      // Warm pulse core at chest
      const pulseGrad = ctx.createRadialGradient(
        cx,
        cy - 24 * baseScale,
        1,
        cx,
        cy - 24 * baseScale,
        36 * baseScale * heartbeat
      );
      pulseGrad.addColorStop(0, "rgba(252, 224, 172, 0.72)");
      pulseGrad.addColorStop(1, "rgba(232, 148, 86, 0)");
      ctx.fillStyle = pulseGrad;
      ctx.beginPath();
      ctx.arc(cx, cy - 24 * baseScale, 36 * baseScale * heartbeat, 0, Math.PI * 2);
      ctx.fill();

      // Wide stream of physical-plane observations drifting gently around the passing forms
      ctx.save();
      ctx.font = `italic ${Math.max(10, Math.round(11.5 * baseScale))}px Georgia, serif`;
      ctx.textAlign = "center";
      const slots = [
        { side: -1, dx: 118, dy: -66 },
        { side: 1, dx: 120, dy: -40 },
        { side: -1, dx: 126, dy: 28 },
        { side: 1, dx: 116, dy: 52 },
      ];
      for (let i = 0; i < slots.length; i++) {
        const s = slots[i];
        const idx = Math.floor(t * 0.34 + i * 7) % BODY_ECHOES.length;
        const life = (t * 0.34 + i * 0.25) % 1;
        const alpha = Math.sin(life * Math.PI) * 0.84;
        const ex = clamp(cx + s.side * s.dx * baseScale, 54, w - 54);
        const ey = clamp(cy + s.dy * baseScale, 42, h - 56);
        ctx.fillStyle = `rgba(250, 214, 160, ${alpha.toFixed(2)})`;
        ctx.fillText(BODY_ECHOES[idx], ex, ey);
      }
      ctx.restore();

      ctx.restore();
    };

    // ------------------------------------------------------------------
    // CHANNEL 2: PSYCHOLOGY / MIND
    // ------------------------------------------------------------------
    const drawChannel2Mind = (
      w: number,
      h: number,
      t: number,
      dt: number,
      weight: number
    ) => {
      if (weight <= 0.01) return;
      const cx = w * 0.5;
      const cy = h * 0.48;
      const baseScale = Math.min(w, h) / 400;

      ctx.save();
      ctx.globalAlpha = weight;

      // Translucent physical shell ("the physical body is merely the carrier of that")
      ctx.save();
      traceBodyPath(ctx, cx, cy, baseScale * 1.02, 0.6);
      ctx.strokeStyle = "rgba(196, 189, 255, 0.38)";
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1.35;
      ctx.stroke();
      ctx.restore();

      // Shifting emotional weather cycle (0..1 between elation/gold & anxiety/indigo-cyan)
      const moodWave = 0.5 + 0.5 * Math.sin(t * 0.55);
      const turbulence = 1 + stateRef.current.pointerSpeed * 3.5;

      // Inner emotional nebula clouds inside head & chest
      const headY = cy - 82 * baseScale;
      const heartY = cy - 18 * baseScale;

      const weatherGrad = ctx.createRadialGradient(
        cx + Math.sin(t * 1.1) * 14 * baseScale,
        lerp(headY, heartY, 0.45),
        4,
        cx,
        lerp(headY, heartY, 0.45),
        120 * baseScale
      );
      weatherGrad.addColorStop(
        0,
        moodWave > 0.5 ? "rgba(94, 234, 212, 0.34)" : "rgba(123, 108, 255, 0.42)"
      );
      weatherGrad.addColorStop(
        0.55,
        moodWave > 0.5 ? "rgba(232, 121, 249, 0.2)" : "rgba(56, 189, 248, 0.18)"
      );
      weatherGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = weatherGrad;
      ctx.beginPath();
      ctx.arc(cx, cy - 35 * baseScale, 130 * baseScale, 0, Math.PI * 2);
      ctx.fill();

      // Swirling mental currents & balanced warm/cool mood particles
      for (let i = 0; i < mindParticles.length; i++) {
        const mp = mindParticles[i];
        mp.angle += mp.speed * dt * 0.85 * turbulence;
        const rx = (52 + mp.radiusRatio * 74) * baseScale;
        const ry = (36 + mp.radiusRatio * 68) * baseScale;
        const px = cx + Math.cos(mp.angle) * rx;
        const py = cy - 36 * baseScale + Math.sin(mp.angle * 1.2 + mp.moodOffset) * ry;

        const bucket = i % 3;
        ctx.fillStyle =
          bucket === 0
            ? "rgba(251, 191, 36, 0.88)"
            : bucket === 1
              ? "rgba(94, 234, 212, 0.88)"
              : "rgba(167, 139, 250, 0.88)";
        ctx.beginPath();
        ctx.arc(px, py, mp.size * baseScale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Brief thought-lightning arcs during anxious peaks or rapid pointer stir
      if (moodWave < 0.45 || stateRef.current.pointerSpeed > 0.35) {
        ctx.save();
        ctx.strokeStyle = "rgba(192, 132, 252, 0.56)";
        ctx.lineWidth = 1.1;
        for (let b = 0; b < 3; b++) {
          ctx.beginPath();
          let lx = cx + Math.sin(t * 4 + b * 2) * 26 * baseScale;
          let ly = headY;
          ctx.moveTo(lx, ly);
          for (let seg = 0; seg < 4; seg++) {
            lx += Math.sin(t * 9 + seg * 3 + b) * 22 * baseScale;
            ly += 16 * baseScale;
            ctx.lineTo(lx, ly);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Passing fleeting thought labels across the full joyful/human/playful spectrum
      ctx.save();
      ctx.font = `italic ${Math.max(11, Math.round(12 * baseScale))}px Georgia, serif`;
      ctx.textAlign = "center";
      for (let i = 0; i < 4; i++) {
        const idx = Math.floor(t * 0.34 + i * 5) % MIND_THOUGHTS.length;
        const item = MIND_THOUGHTS[idx];
        const life = (t * 0.34 + i * 0.25) % 1;
        const alpha = Math.sin(life * Math.PI) * 0.9;
        const angle = (i * 1.57 + t * 0.22) % (Math.PI * 2);
        const tx = cx + Math.cos(angle) * (88 + (i % 2) * 24) * baseScale;
        const ty = cy - 34 * baseScale + Math.sin(angle) * 56 * baseScale;
        const rgb =
          item.tone === "warm"
            ? "253, 224, 155"
            : item.tone === "bright"
              ? "153, 246, 228"
              : "196, 181, 253";
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(2)})`;
        ctx.fillText(item.label, tx, ty);
      }
      ctx.restore();

      ctx.restore();
    };

    // ------------------------------------------------------------------
    // CHANNEL 3: ASTRAL / 12 ARCHETYPES
    // ------------------------------------------------------------------
    const drawChannel3Astral = (
      w: number,
      h: number,
      t: number,
      weight: number
    ) => {
      if (weight <= 0.01) return;
      const cx = w * 0.5;
      const cy = h * 0.41;
      const baseScale = Math.min(w, h) / 435;
      const outerR = 122 * baseScale;
      const innerR = 80 * baseScale;
      const wheelRot = t * 0.14;

      ctx.save();
      ctx.globalAlpha = weight;

      // Active archetype: pinned on tap/click for 6.5s, hovered on desktop, or cycles gently
      const isPinned = t < stateRef.current.zodiacPinnedUntil;
      let activeIdx = isPinned
        ? stateRef.current.selectedZodiac
        : Math.floor(t * 0.28) % 12;

      if (!isPinned && stateRef.current.pointerActive) {
        const dx = stateRef.current.pointerX * w - cx;
        const dy = stateRef.current.pointerY * h - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > 34 * baseScale && dist < outerR + 34 * baseScale) {
          const rawAngle = Math.atan2(dy, dx) - wheelRot + Math.PI / 2;
          const norm = ((rawAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          activeIdx = Math.floor((norm / (Math.PI * 2)) * 12) % 12;
          stateRef.current.selectedZodiac = activeIdx;
        }
      }

      // Sacred outer rings
      ctx.strokeStyle = "rgba(192, 132, 252, 0.42)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(96, 165, 250, 0.34)";
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.stroke();

      // 12 Astral Houses & Rays (keeps breathing and orbiting even when one sign is selected)
      const starNodes: { x: number; y: number }[] = [];

      for (let i = 0; i < 12; i++) {
        const a = wheelRot + (i / 12) * Math.PI * 2 - Math.PI / 2;
        const nx = cx + Math.cos(a) * ((outerR + innerR) * 0.5);
        const ny = cy + Math.sin(a) * ((outerR + innerR) * 0.5);
        const isActive = i === activeIdx;

        // Spoke line
        ctx.strokeStyle = isActive
          ? "rgba(253, 224, 71, 0.8)"
          : "rgba(192, 132, 252, 0.24)";
        ctx.lineWidth = isActive ? 1.7 : 0.9;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 26 * baseScale, cy + Math.sin(a) * 26 * baseScale);
        ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
        ctx.stroke();

        // Archetype glyph node
        ctx.fillStyle = isActive ? "#fef08a" : "rgba(233, 213, 255, 0.82)";
        ctx.font = `${isActive ? 600 : 400} ${Math.round(
          (isActive ? 19 : 13.5) * baseScale
        )}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ZODIAC_ARCHETYPES[i].glyph, nx, ny);

        if (isActive) {
          const pulseR = (22 + Math.sin(t * 2.4) * 3) * baseScale;
          const halo = ctx.createRadialGradient(nx, ny, 1, nx, ny, pulseR);
          halo.addColorStop(0, "rgba(253, 224, 71, 0.58)");
          halo.addColorStop(1, "rgba(252, 211, 77, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(nx, ny, pulseR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Inner constellation vertex permuted by activeIdx + live cosmic breath
        const breathe = Math.sin(t * 1.35 + i * 0.65) * 4.5 * baseScale;
        const permRadius =
          (30 + ((i * (activeIdx + 3)) % 5) * 8) * baseScale + breathe;
        starNodes.push({
          x: cx + Math.cos(a + activeIdx * 0.12) * permRadius,
          y: cy + Math.sin(a + activeIdx * 0.12) * permRadius,
        });
      }

      // Connect constellation lattice inside the figure
      ctx.strokeStyle = "rgba(147, 197, 253, 0.78)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const p1 = starNodes[i];
        const p2 = starNodes[(i + (activeIdx % 5) + 1) % 12];
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();

      for (let i = 0; i < starNodes.length; i++) {
        const node = starNodes[i];
        const twinkle = 0.8 + 0.2 * Math.sin(t * 2.1 + i);
        ctx.fillStyle = `rgba(224, 242, 254, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 2.5 * baseScale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Active archetype pattern readout (name, key, and plain essence)
      const active = ZODIAC_ARCHETYPES[activeIdx];
      const titleSize = Math.max(10, Math.round(11.5 * baseScale));
      const essenceSize = Math.max(10, Math.round(11 * baseScale));

      ctx.textAlign = "center";
      ctx.font = `600 ${titleSize}px monospace`;
      ctx.fillStyle = "rgba(254, 240, 138, 0.96)";
      ctx.fillText(
        `${active.glyph} ${active.name.toUpperCase()} · ${active.key.toUpperCase()} (${activeIdx + 1}/12)`,
        cx,
        cy + outerR + 17 * baseScale
      );

      ctx.font = `italic ${essenceSize}px Georgia, serif`;
      ctx.fillStyle = "rgba(241, 245, 249, 0.88)";
      ctx.fillText(
        active.essence,
        cx,
        cy + outerR + 33 * baseScale
      );

      ctx.restore();
    };

    // ------------------------------------------------------------------
    // CHANNEL 4: SOUL ("You in there, I'm in here")
    // ------------------------------------------------------------------
    const drawChannel4Soul = (
      w: number,
      h: number,
      t: number,
      weight: number
    ) => {
      if (weight <= 0.01) return;
      const isFull = stateRef.current.fullViewport;
      const cx = isFull ? w * stateRef.current.focalX : w * 0.5;
      const cy = isFull ? h * stateRef.current.focalY : h * 0.46;
      const hasCrt = isFull && stateRef.current.crtW > 0 && stateRef.current.crtH > 0;
      const baseScale = hasCrt
        ? Math.min(stateRef.current.crtW, stateRef.current.crtH) / 380
        : Math.min(w, h) / 400;

      ctx.save();
      ctx.globalAlpha = weight;

      // Nested translucent casings receding outward (body, mind, astral)
      const shellRadii = [145, 118, 92];
      const shellColors = [
        "rgba(232, 148, 86, 0.26)",
        "rgba(123, 108, 255, 0.3)",
        "rgba(192, 132, 252, 0.36)",
      ];
      shellRadii.forEach((r, idx) => {
        ctx.strokeStyle = shellColors[idx];
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(cx, cy, r * baseScale, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Warm luminous Soul Aura
      const breathe = 1 + 0.04 * Math.sin(t * 1.2);
      const soulAura = ctx.createRadialGradient(
        cx,
        cy,
        2,
        cx,
        cy,
        88 * baseScale * breathe
      );
      soulAura.addColorStop(0, "rgba(255, 249, 235, 0.62)");
      soulAura.addColorStop(0.45, "rgba(252, 211, 141, 0.28)");
      soulAura.addColorStop(0.8, "rgba(249, 168, 212, 0.12)");
      soulAura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = soulAura;
      ctx.beginPath();
      ctx.arc(cx, cy, 88 * baseScale * breathe, 0, Math.PI * 2);
      ctx.fill();

      // Gaze subtly tracks viewer's cursor/finger with calm recognition
      const lookX = (stateRef.current.pointerX - 0.5) * 8 * baseScale;
      const lookY = (stateRef.current.pointerY - 0.5) * 6 * baseScale;

      const eyeOffsetX = 28 * baseScale;
      [-1, 1].forEach((side) => {
        const ex = cx + side * eyeOffsetX;
        const ey = cy - 4 * baseScale;
        const ew = 22 * baseScale;
        const eh = 12.5 * baseScale;

        // Almond eye contour
        ctx.save();
        ctx.strokeStyle = "rgba(254, 249, 224, 0.96)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(ex - ew, ey);
        ctx.quadraticCurveTo(ex, ey - eh * 1.45, ex + ew, ey);
        ctx.quadraticCurveTo(ex, ey + eh * 1.45, ex - ew, ey);
        ctx.stroke();

        // Warm glowing iris following viewer gently
        const ix = ex + lookX * 0.7;
        const iy = ey + lookY * 0.7;
        const irisGrad = ctx.createRadialGradient(ix, iy, 1, ix, iy, 9.5 * baseScale);
        irisGrad.addColorStop(0, "#ffffff");
        irisGrad.addColorStop(0.45, "#fde68a");
        irisGrad.addColorStop(1, "rgba(249, 168, 212, 0.22)");
        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.arc(ix, iy, 9 * baseScale, 0, Math.PI * 2);
        ctx.fill();

        // Calm deep pupil spark
        ctx.fillStyle = "#1e1028";
        ctx.beginPath();
        ctx.arc(ix, iy, 3.6 * baseScale, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.98)";
        ctx.beginPath();
        ctx.arc(ix + 1.4 * baseScale, iy - 1.4 * baseScale, 1.3 * baseScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Subtle second mirrored soul-spark ("you in there, I'm in here")
      const echoY = cy + 62 * baseScale;
      ctx.strokeStyle = "rgba(249, 168, 212, 0.56)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 20 * baseScale);
      ctx.lineTo(cx, echoY - 10 * baseScale);
      ctx.stroke();

      ctx.fillStyle = "rgba(254, 243, 199, 0.85)";
      ctx.beginPath();
      ctx.arc(cx, echoY, 4.5 * baseScale * breathe, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    // ------------------------------------------------------------------
    // CHANNEL 5: THE ONE ("One awareness in a multiplicity of forms")
    // ------------------------------------------------------------------
    const drawChannel5One = (
      w: number,
      h: number,
      t: number,
      weight: number
    ) => {
      if (weight <= 0.01) return;
      const isFull = stateRef.current.fullViewport;
      const cx = isFull ? w * stateRef.current.focalX : w * 0.5;
      const cy = isFull ? h * stateRef.current.focalY : h * 0.47;
      const hasCrtMeasure = isFull && stateRef.current.crtW > 0 && stateRef.current.crtH > 0;
      const baseScale = hasCrtMeasure
        ? Math.min(stateRef.current.crtW, stateRef.current.crtH) / 375
        : Math.min(w, h) / 380;

      ctx.save();
      ctx.globalAlpha = weight;

      // Recursive concentric mirror ripples ("yourself looking at yourself looking at yourself")
      for (let r = 1; r <= 7; r++) {
        const radius = r * 26 * baseScale + Math.sin(t * 0.7 - r * 0.6) * 4 * baseScale;
        ctx.strokeStyle = `rgba(226, 232, 240, ${(0.28 - r * 0.032).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Multiplicity of distinct outer forms all lit by ONE identical central awareness
      const formsCount = 12;
      const orbitR = 112 * baseScale;
      const rot = t * 0.06;

      // Shared golden-white web threads connecting every form to center and to each other
      ctx.strokeStyle = "rgba(186, 230, 253, 0.22)";
      ctx.lineWidth = 0.9;
      for (let i = 0; i < formsCount; i++) {
        const a = rot + (i / formsCount) * Math.PI * 2;
        const fx = cx + Math.cos(a) * orbitR;
        const fy = cy + Math.sin(a) * orbitR * 0.86;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(fx, fy);
        ctx.stroke();
      }

      // Central One Eye / Radiant Source
      const centerGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 54 * baseScale);
      centerGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      centerGlow.addColorStop(0.35, "rgba(224, 231, 255, 0.5)");
      centerGlow.addColorStop(1, "rgba(147, 197, 253, 0)");
      ctx.fillStyle = centerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 54 * baseScale, 0, Math.PI * 2);
      ctx.fill();

      // Center recursive eye
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 24 * baseScale, cy);
      ctx.quadraticCurveTo(cx, cy - 16 * baseScale, cx + 24 * baseScale, cy);
      ctx.quadraticCurveTo(cx, cy + 16 * baseScale, cx - 24 * baseScale, cy);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5 * baseScale, 0, Math.PI * 2);
      ctx.fill();

      // Surrounding varied forms — each physically unique, yet holding the identical spark
      for (let i = 0; i < formsCount; i++) {
        const a = rot + (i / formsCount) * Math.PI * 2;
        const fx = cx + Math.cos(a) * orbitR;
        const fy = cy + Math.sin(a) * orbitR * 0.86;

        // Check interactive ripples passing through this form
        let rippleBoost = 0;
        for (const rip of ripplesRef.current) {
          const age = t - rip.bornAt;
          const ripRadius = age * 220 * baseScale;
          const dist = Math.hypot(fx - rip.x * w, fy - rip.y * h);
          if (Math.abs(dist - ripRadius) < 36 * baseScale) {
            rippleBoost = Math.max(rippleBoost, 1 - Math.abs(dist - ripRadius) / (36 * baseScale));
          }
        }

        const shapeScale = (0.18 + (i % 3) * 0.04) * baseScale;
        ctx.save();
        traceBodyPath(ctx, fx, fy + 4 * baseScale, shapeScale, i * 0.9);
        ctx.strokeStyle = `rgba(186, 230, 253, ${(0.34 + rippleBoost * 0.5).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Identical white-gold spark of One awareness in every single form
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.82 + rippleBoost * 0.18).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy - 4 * baseScale, (3 + rippleBoost * 3) * baseScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    };

    // ------------------------------------------------------------------
    // CHANNEL 6: THE VOID ("Before the Word")
    // ------------------------------------------------------------------
    const drawChannel6Void = (
      w: number,
      h: number,
      t: number,
      weight: number
    ) => {
      if (weight <= 0.01) return;

      const cx = stateRef.current.fullViewport ? w * stateRef.current.focalX : w * 0.5;
      const cy = stateRef.current.fullViewport ? h * stateRef.current.focalY : h * 0.5;
      const maxR = Math.max(w, h) * 0.65;

      // Two slow, out-of-phase abyssal breaths creating boundless depth with zero form
      const breathA = 0.042 + 0.024 * Math.sin(t * 0.34);
      const breathB = 0.025 + 0.016 * Math.cos(t * 0.23 + 1.1);

      const outerAbyss = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
      outerAbyss.addColorStop(0, `rgba(100, 116, 139, ${(breathA * weight).toFixed(4)})`);
      outerAbyss.addColorStop(0.38, `rgba(30, 41, 59, ${(breathB * weight).toFixed(4)})`);
      outerAbyss.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.save();
      ctx.fillStyle = outerAbyss;
      ctx.fillRect(0, 0, w, h);

      // Faintest unformed dust fading into infinite depth
      for (let i = 0; i < 18; i++) {
        const p = dust[i];
        const fade = 0.5 + 0.5 * Math.sin(t * 0.55 + p.phase);
        ctx.fillStyle = `rgba(148, 163, 184, ${(0.075 * fade * weight).toFixed(4)})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft pointer clearing breath when touched/moved, dissolving immediately
      if (stateRef.current.pointerActive) {
        const px = stateRef.current.pointerX * w;
        const py = stateRef.current.pointerY * h;
        const touchGlow = ctx.createRadialGradient(px, py, 0, px, py, 96);
        touchGlow.addColorStop(0, `rgba(148, 163, 184, ${(0.045 * weight).toFixed(4)})`);
        touchGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = touchGlow;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.restore();
    };

    // ------------------------------------------------------------------
    // CRT STATIC BURST & POWER-ON CATHODE RAY BLOOM
    // ------------------------------------------------------------------
    const drawCrtEffects = (
      w: number,
      h: number,
      staticAmt: number,
      powerLvl: number
    ) => {
      // Static snow burst when flicking dial
      if (staticAmt > 0.02 && powerLvl > 0.1) {
        ctx.save();
        ctx.globalAlpha = staticAmt * 0.65;
        const bars = 28;
        for (let i = 0; i < bars; i++) {
          const y = Math.random() * h;
          const bh = 1 + Math.random() * 6;
          const lum = Math.floor(140 + Math.random() * 115);
          ctx.fillStyle = `rgb(${lum},${lum},${lum + 10})`;
          ctx.fillRect(0, y, w, bh);
        }
        ctx.restore();
      }

      // Authentic horizontal phosphor beam expansion on Power-On / collapse on Power-Off
      if (powerLvl > 0.005 && powerLvl < 0.98) {
        ctx.save();
        const beamH = Math.max(2, h * Math.pow(powerLvl, 2.4));
        const maskTop = (h - beamH) * 0.5;
        ctx.fillStyle = "#040408";
        ctx.fillRect(0, 0, w, maskTop);
        ctx.fillRect(0, maskTop + beamH, w, h - (maskTop + beamH));

        ctx.fillStyle = `rgba(255, 244, 214, ${(1 - powerLvl) * 0.85})`;
        ctx.fillRect(0, maskTop - 1, w, 2);
        ctx.fillRect(0, maskTop + beamH - 1, w, 2);
        ctx.restore();
      }
    };

    const renderFrame = (now: number) => {
      syncPendingSize();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      const s = stateRef.current;
      // Smoothly ease channel depth, power level, and static decay
      s.smoothChannel += (s.targetChannel - s.smoothChannel) * Math.min(1, dt * 4.5);
      const targetPower = s.powered ? 1 : 0;
      s.powerLevel += (targetPower - s.powerLevel) * Math.min(1, dt * (s.powered ? 4.2 : 6.5));
      s.staticBurst = Math.max(0, s.staticBurst - dt * 3.8);
      s.pointerSpeed = Math.max(0, s.pointerSpeed - dt * 2.4);

      // Prune expired ripples
      ripplesRef.current = ripplesRef.current.filter((r) => t - r.bornAt < 2.8);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      drawCosmicBackdrop(w, h, t, s.smoothChannel, s.powerLevel);

      if (s.powerLevel > 0.02) {
        const w1 = clamp(1 - Math.abs(s.smoothChannel - 1), 0, 1) * s.powerLevel;
        const w2 = clamp(1 - Math.abs(s.smoothChannel - 2), 0, 1) * s.powerLevel;
        const w3 = clamp(1 - Math.abs(s.smoothChannel - 3), 0, 1) * s.powerLevel;
        const w4 = clamp(1 - Math.abs(s.smoothChannel - 4), 0, 1) * s.powerLevel;
        const w5 = clamp(1 - Math.abs(s.smoothChannel - 5), 0, 1) * s.powerLevel;
        const w6 = clamp(1 - Math.abs(s.smoothChannel - 6), 0, 1) * s.powerLevel;

        drawChannel1Body(w, h, t, dt, w1);
        drawChannel2Mind(w, h, t, dt, w2);
        drawChannel3Astral(w, h, t, w3);
        drawChannel4Soul(w, h, t, w4);
        drawChannel5One(w, h, t, w5);
        drawChannel6Void(w, h, t, w6);

        // Draw subtle interactive pointer ripple waves
        for (const rip of ripplesRef.current) {
          const age = t - rip.bornAt;
          const alpha = Math.max(0, 1 - age / 2.4) * 0.45 * (1 - w6);
          if (alpha > 0.01) {
            ctx.strokeStyle = `rgba(255, 250, 235, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(rip.x * w, rip.y * h, age * 180, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      drawCrtEffects(w, h, s.staticBurst, s.powerLevel);
      ctx.restore();

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const updatePointer = (
    clientX: number,
    clientY: number,
    markActive: boolean
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp((clientY - rect.top) / rect.height, 0, 1);
    const dx = nx - stateRef.current.pointerX;
    const dy = ny - stateRef.current.pointerY;

    stateRef.current.pointerX = nx;
    stateRef.current.pointerY = ny;
    stateRef.current.pointerActive = markActive;
    stateRef.current.pointerSpeed = clamp(
      stateRef.current.pointerSpeed + Math.hypot(dx, dy) * 8,
      0,
      1.8
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const isTouch = e.pointerType === "touch";
    updatePointer(e.clientX, e.clientY, !isTouch);

    const nowSec = performance.now() / 1000;
    const canvas = canvasRef.current;
    if (canvas && Math.round(stateRef.current.targetChannel) === 3) {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w * 0.5;
      const cy = h * 0.41;
      const baseScale = Math.min(w, h) / 435;
      const dx = e.clientX - rect.left - cx;
      const dy = e.clientY - rect.top - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > 34 * baseScale) {
        const wheelRot = nowSec * 0.14;
        const rawAngle = Math.atan2(dy, dx) - wheelRot + Math.PI / 2;
        const norm = ((rawAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        stateRef.current.selectedZodiac =
          Math.floor((norm / (Math.PI * 2)) * 12) % 12;
      } else {
        // Clicking the inner constellation dot cycles cleanly to the next archetype
        stateRef.current.selectedZodiac =
          (stateRef.current.selectedZodiac + 1) % 12;
      }
      stateRef.current.zodiacPinnedUntil = nowSec + 6.5;
    }

    ripplesRef.current.push({
      x: stateRef.current.pointerX,
      y: stateRef.current.pointerY,
      bornAt: nowSec,
      strength: 1,
    });
    onCanvasTap?.();
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) =>
        updatePointer(e.clientX, e.clientY, e.pointerType !== "touch")
      }
      onPointerUp={(e) => {
        if (e.pointerType === "touch") {
          stateRef.current.pointerActive = false;
        }
      }}
      onPointerCancel={() => {
        stateRef.current.pointerActive = false;
      }}
      onPointerLeave={() => {
        stateRef.current.pointerActive = false;
      }}
      onPointerDown={handlePointerDown}
      className={`block h-full w-full touch-pan-y select-none ${className}`}
    />
  );
}
