import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BODY_ECHOES,
  CHANNELS,
  MIND_THOUGHTS,
  ZODIAC_ARCHETYPES,
  getChannelBySlug,
  type ChannelId,
} from "@/data/channels";
import {
  SITE_BRAND_LABEL,
  buildChannelJsonLd,
  getSiteUrl,
  serializeJsonLd,
} from "@/lib/seo";

export function generateStaticParams() {
  return CHANNELS.map((channel) => ({ slug: channel.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const channel = getChannelBySlug(slug);
  if (!channel) return {};

  const canonical = `/channels/${channel.slug}`;

  return {
    title: channel.seoTitle,
    description: channel.seoDescription,
    keywords: [...channel.keywords, "Ram Dass", "Channels of Consciousness"],
    alternates: {
      canonical,
    },
    openGraph: {
      title: channel.seoTitle,
      description: channel.seoDescription,
      url: canonical,
      siteName: SITE_BRAND_LABEL,
      locale: "en_US",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: channel.seoTitle,
      description: channel.seoDescription,
    },
  };
}

function ChannelMotifStrip({ channelId }: { channelId: ChannelId }) {
  if (channelId === 1) {
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <p className="font-mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">
          Forms passing on Channel 1
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {BODY_ECHOES.map((echo) => (
            <span
              key={echo}
              className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 font-mono text-[11px] text-stone-300"
            >
              {echo}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (channelId === 2) {
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <p className="font-mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">
          Inner weather moving through Channel 2
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {MIND_THOUGHTS.map((thought) => (
            <span
              key={thought.label}
              className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 font-mono text-[11px] text-stone-300"
            >
              {thought.label}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (channelId === 3) {
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <p className="font-mono text-[10px] tracking-[0.2em] text-stone-500 uppercase">
          The twelve cosmic archetypes
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
          {ZODIAC_ARCHETYPES.map((arch) => (
            <div
              key={arch.name}
              className="rounded-xl border border-white/8 bg-black/30 px-3.5 py-2.5"
            >
              <div className="font-mono text-xs text-stone-200">
                <span className="mr-1.5 text-purple-300">{arch.glyph}</span>
                <span>{arch.name}</span>{" "}
                <span className="text-stone-500">· {arch.key}</span>
              </div>
              <p className="mt-1 text-xs text-stone-400">{arch.essence}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

export default async function ChannelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const channel = getChannelBySlug(slug);
  if (!channel) {
    notFound();
  }

  const prevChannel =
    channel.id > 1 ? CHANNELS[channel.id - 2] : undefined;
  const nextChannel =
    channel.id < CHANNELS.length ? CHANNELS[channel.id] : undefined;
  const jsonLd = buildChannelJsonLd(channel, getSiteUrl());

  return (
    <main
      className="min-h-dvh w-full px-5 py-8 text-stone-200 sm:px-8 sm:py-12"
      style={{
        background: `radial-gradient(circle at 70% 15%, ${channel.theme.glow} 0%, transparent 45%), linear-gradient(180deg, ${channel.theme.bgFrom} 0%, #04040a 55%, ${channel.theme.bgTo} 100%)`,
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <div className="mx-auto max-w-3xl">
        {/* Top Sanctuary Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <Link
            href="/"
            className="flex items-baseline gap-3 text-stone-100 transition hover:opacity-85"
          >
            <span className="font-serif text-2xl tracking-[0.2em] lowercase">
              one
            </span>
            <span className="font-mono text-[10px] tracking-[0.22em] text-stone-400 uppercase">
              ← Return to The Dial
            </span>
          </Link>

          <Link
            href={`/?ch=${channel.id}`}
            className="rounded-full border border-white/20 bg-white/[0.06] px-4 py-1.5 font-mono text-[11px] tracking-wider uppercase transition hover:border-white/40 hover:bg-white/[0.12] hover:text-white"
            style={{ color: channel.theme.textAccent }}
          >
            Tune TV to Ch {channel.id} →
          </Link>
        </header>

        {/* Channel Essay */}
        <article className="mt-10">
          <p
            className="font-mono text-[11px] tracking-[0.22em] uppercase"
            style={{ color: channel.theme.textAccent }}
          >
            {channel.code} · {channel.inTime ? "Inside Time" : "Beyond Time"} ·{" "}
            {channel.shellLabel}
          </p>

          <h1 className="mt-3 font-serif text-4xl font-normal tracking-wide text-stone-100 sm:text-5xl">
            {channel.roman}. {channel.name}{" "}
            <span className="block text-2xl italic text-stone-400 sm:inline sm:text-3xl">
              — {channel.subtitle}
            </span>
          </h1>

          <p className="mt-4 font-serif text-xl italic text-stone-300">
            “{channel.whisper}”
          </p>

          <section className="mt-8 space-y-5">
            <div>
              <h2 className="font-mono text-[11px] tracking-[0.2em] text-stone-500 uppercase">
                What you&apos;re tuned into
              </h2>
              <p className="mt-2 text-base leading-relaxed text-stone-200">
                {channel.plainMeaning}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <h2
                className="font-mono text-[11px] tracking-[0.2em] uppercase"
                style={{ color: channel.theme.textAccent }}
              >
                The cosmic joke on this channel
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-300 sm:text-base">
                {channel.playfulTwist}
              </p>
            </div>
          </section>

          <section className="mt-10 space-y-4">
            <h2 className="font-mono text-[11px] tracking-[0.2em] text-stone-500 uppercase">
              From the Ram Dass lecture
            </h2>
            {channel.ramDassQuotes.map((quote, idx) => (
              <blockquote
                key={idx}
                className="border-l-2 pl-5 font-serif text-xl italic leading-relaxed text-stone-100/95"
                style={{ borderColor: channel.theme.primary }}
              >
                “{quote}”
              </blockquote>
            ))}
            <p className="pt-1 font-mono text-[11px] tracking-[0.18em] text-stone-500 uppercase">
              — Ram Dass · Channels of Consciousness
            </p>
          </section>

          <ChannelMotifStrip channelId={channel.id} />

          {/* Interactive CTA */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-black/40 p-6">
            <div>
              <p className="font-serif text-xl text-stone-100">
                Experience {channel.name} on the retro CRT dial
              </p>
              <p className="mt-1 text-sm text-stone-400">
                Generative canvas visuals and ambient Web Audio synthesized live
                in your browser.
              </p>
            </div>
            <Link
              href={`/?ch=${channel.id}`}
              className="rounded-full border border-white/25 bg-white/[0.08] px-5 py-2.5 font-mono text-xs tracking-wider uppercase transition hover:border-white/45 hover:bg-white/[0.15] hover:text-white"
              style={{ color: channel.theme.textAccent }}
            >
              Open Channel {channel.roman} →
            </Link>
          </div>
        </article>

        {/* Prev / Next + All 6 Channels Index */}
        <nav
          aria-label="Channel navigation"
          className="mt-12 border-t border-white/10 pt-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            {prevChannel ? (
              <Link
                href={`/channels/${prevChannel.slug}`}
                className="font-mono text-xs tracking-wider text-stone-400 uppercase transition hover:text-stone-100"
              >
                ← {prevChannel.roman}. {prevChannel.name}
              </Link>
            ) : (
              <span />
            )}

            {nextChannel ? (
              <Link
                href={`/channels/${nextChannel.slug}`}
                className="font-mono text-xs tracking-wider text-stone-400 uppercase transition hover:text-stone-100"
              >
                {nextChannel.roman}. {nextChannel.name} →
              </Link>
            ) : (
              <Link
                href="/channels/physical-body"
                className="font-mono text-xs tracking-wider text-stone-400 uppercase transition hover:text-stone-100"
              >
                Return to I. Physical Body →
              </Link>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {CHANNELS.map((c) => {
              const isCurrent = c.id === channel.id;
              return (
                <Link
                  key={c.id}
                  href={`/channels/${c.slug}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className="rounded-full px-3 py-1 font-mono text-[11px] tracking-wider transition"
                  style={{
                    border: isCurrent
                      ? `1px solid ${c.theme.primary}`
                      : "1px solid rgba(255,255,255,0.1)",
                    backgroundColor: isCurrent
                      ? "rgba(255,255,255,0.08)"
                      : "rgba(255,255,255,0.02)",
                    color: isCurrent ? c.theme.textAccent : "#a8a29e",
                  }}
                >
                  {c.roman}. {c.shellLabel}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </main>
  );
}
