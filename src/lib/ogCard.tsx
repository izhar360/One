import { ImageResponse } from "next/og";
import { CHANNELS, type ChannelDefinition } from "@/data/channels";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

/**
 * Shared retro-cosmic dial icon renderer used for `icon.tsx` and `apple-icon.tsx`.
 */
export function renderDialIcon(px: number, radiusPx: number, bordered: boolean) {
  const ring = Math.round(px * 0.59);
  const dot = Math.round(px * 0.16);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radiusPx,
          background:
            "radial-gradient(circle at 50% 45%, #2a1812 0%, #090812 74%, #04040a 100%)",
          border: bordered ? "4px solid rgba(232, 148, 86, 0.35)" : "none",
        }}
      >
        <div
          style={{
            width: ring,
            height: ring,
            borderRadius: 999,
            border: "3px solid rgba(232, 148, 86, 0.68)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: dot,
              height: dot,
              borderRadius: 999,
              background: "#e89456",
            }}
          />
        </div>
      </div>
    ),
    { width: px, height: px }
  );
}

/**
 * Shared retro-cosmic ImageResponse card renderer used for both root `/`
 * and per-channel `/channels/[slug]` Open Graph / Twitter share previews.
 */
export function renderOgCard(channel?: ChannelDefinition) {
  const primary = channel?.theme.primary ?? "#e89456";
  const secondary = channel?.theme.secondary ?? "#7b6cff";
  const bgFrom = channel?.theme.bgFrom ?? "#11091c";
  const bgTo = channel?.theme.bgTo ?? "#04040a";
  const kicker = channel
    ? `${channel.code} · ${channel.inTime ? "INSIDE TIME" : "BEYOND TIME"}`
    : "01 · THE DIAL · RAM DASS";
  const heading = channel
    ? `${channel.roman}. ${channel.name}`
    : "Channels of Consciousness";
  const subheading = channel
    ? `${channel.subtitle} — ${channel.whisper}`
    : "Six ways of seeing who you are — from outer body to quiet stillness.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: `radial-gradient(circle at 78% 42%, ${primary}33 0%, transparent 52%), radial-gradient(circle at 22% 80%, ${secondary}22 0%, transparent 48%), linear-gradient(155deg, ${bgFrom} 0%, ${bgTo} 100%)`,
          color: "#f5f5f4",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        {/* Subtle CRT frame border */}
        <div
          style={{
            position: "absolute",
            top: 24,
            right: 24,
            bottom: 24,
            left: 24,
            borderRadius: 28,
            border: "1px solid rgba(255, 228, 196, 0.16)",
            display: "flex",
          }}
        />

        {/* Top header bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <span
              style={{
                fontSize: 38,
                letterSpacing: "0.2em",
                color: "#f5f5f4",
              }}
            >
              one
            </span>
            <span
              style={{
                fontSize: 16,
                fontFamily: "monospace",
                letterSpacing: "0.22em",
                color: primary,
              }}
            >
              {kicker}
            </span>
          </div>

          {/* Concentric dial emblem */}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              border: `2px solid ${primary}88`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,0.03)",
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: primary,
              }}
            />
          </div>
        </div>

        {/* Main title & whisper */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              fontSize: channel ? 74 : 68,
              lineHeight: 1.08,
              letterSpacing: "-0.01em",
              color: "#fafaf9",
              display: "flex",
            }}
          >
            {heading}
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#d6d3d1",
              fontStyle: "italic",
              display: "flex",
            }}
          >
            {subheading}
          </div>
        </div>

        {/* Bottom 6-channel dial pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            {CHANNELS.map((c) => {
              const active = channel ? c.id === channel.id : c.id === 5;
              return (
                <div
                  key={c.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "8px 16px",
                    borderRadius: 999,
                    fontFamily: "monospace",
                    fontSize: 16,
                    letterSpacing: "0.1em",
                    border: active
                      ? `1px solid ${c.theme.primary}`
                      : "1px solid rgba(255,255,255,0.14)",
                    background: active
                      ? "rgba(255,255,255,0.09)"
                      : "rgba(255,255,255,0.02)",
                    color: active ? c.theme.textAccent : "#a8a29e",
                  }}
                >
                  {`${c.roman}. ${c.shellLabel}`}
                </div>
              );
            })}
          </div>

          <div
            style={{
              fontFamily: "monospace",
              fontSize: 15,
              letterSpacing: "0.18em",
              color: "#78716c",
              display: "flex",
            }}
          >
            INTERACTIVE EXPERIENCE
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
