import Link from "next/link";
import { CHANNEL_FAQS, CHANNELS } from "@/data/channels";
import { TuneChannelButton } from "@/components/TuneChannelButton";

/**
 * Server-rendered below-the-fold companion guide for search crawlers and readers
 * who want to explore Ram Dass's six Channels of Consciousness in depth.
 */
export function ChannelsFieldGuide() {
  return (
    <section
      id="channels-guide"
      aria-labelledby="channels-guide-heading"
      className="relative z-20 border-t border-white/10 bg-[#04040a] px-5 py-16 text-stone-200 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-4xl">
        {/* Editorial Intro */}
        <header className="max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.22em] text-amber-300/80 uppercase">
            Field Guide · Ram Dass Lecture
          </p>
          <h1
            id="channels-guide-heading"
            className="mt-3 font-serif text-3xl font-normal tracking-wide text-stone-100 sm:text-5xl"
          >
            Channels of Consciousness
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-stone-300 sm:text-base">
            Inspired by Ram Dass&apos;s classic teaching,{" "}
            <span className="italic text-stone-100">one</span> imagines human
            perception as a vintage television dial. Looking at the very same
            person across a room, turning the dial inside your own awareness
            shifts reality across six simultaneous layers — from outer physical
            form to quiet, timeless stillness.
          </p>

          <nav
            aria-label="Jump to channel guide"
            className="mt-6 flex flex-wrap gap-2"
          >
            {CHANNELS.map((ch) => (
              <Link
                key={ch.id}
                href={`/channels/${ch.slug}`}
                className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 font-mono text-[11px] tracking-wider text-stone-300 transition hover:border-white/30 hover:text-white"
              >
                {ch.roman}. {ch.name}
              </Link>
            ))}
          </nav>
        </header>

        {/* Six Channels Grid */}
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {CHANNELS.map((ch) => (
            <article
              key={ch.id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:border-white/20"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="font-mono text-[11px] tracking-[0.22em] uppercase"
                    style={{ color: ch.theme.textAccent }}
                  >
                    {ch.code} · {ch.inTime ? "Inside Time" : "Beyond Time"}
                  </span>
                  <span className="font-mono text-[10px] tracking-widest text-stone-500 uppercase">
                    {ch.shellLabel}
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-2xl font-normal text-stone-100">
                  <Link
                    href={`/channels/${ch.slug}`}
                    className="transition hover:text-white"
                  >
                    {ch.roman}. {ch.name}
                  </Link>{" "}
                  <span className="text-lg italic text-stone-400">
                    — {ch.subtitle}
                  </span>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-stone-300">
                  {ch.plainMeaning}
                </p>

                <p className="mt-3 rounded-xl border border-white/8 bg-black/30 p-3.5 text-xs leading-relaxed text-stone-300/90 sm:text-[13px]">
                  <span
                    className="font-mono text-[10px] tracking-[0.18em] uppercase"
                    style={{ color: ch.theme.textAccent }}
                  >
                    Cosmic joke:{" "}
                  </span>
                  {ch.playfulTwist}
                </p>

                <blockquote
                  className="mt-4 border-l-2 pl-3.5 font-serif text-base italic leading-relaxed text-stone-300"
                  style={{ borderColor: ch.theme.primary }}
                >
                  “{ch.ramDassQuotes[0]}”
                </blockquote>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
                <TuneChannelButton
                  channelId={ch.id}
                  label={`Tune TV to Ch ${ch.id}`}
                  accentColor={ch.theme.textAccent}
                />
                <Link
                  href={`/channels/${ch.slug}`}
                  className="font-mono text-[11px] tracking-wider text-stone-400 uppercase transition hover:text-stone-100"
                >
                  Read Channel {ch.roman} →
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* FAQ / Questions & Context */}
        <section
          aria-labelledby="faq-heading"
          className="mt-16 border-t border-white/10 pt-12"
        >
          <p className="font-mono text-[11px] tracking-[0.22em] text-stone-500 uppercase">
            Questions &amp; Context
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-serif text-2xl font-normal text-stone-100 sm:text-3xl"
          >
            Understanding the Six Channels
          </h2>

          <dl className="mt-8 grid gap-6 sm:grid-cols-2">
            {CHANNEL_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-white/8 bg-white/[0.015] p-5"
              >
                <dt className="font-serif text-lg font-medium text-stone-100">
                  {faq.question}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-stone-400">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-6 font-mono text-[11px] tracking-[0.16em] text-stone-500 uppercase">
          <span>one · Interactive Contemplative Experience</span>
          <a
            href="#dial-stage"
            className="text-stone-400 transition hover:text-stone-200"
          >
            ↑ Back to the dial
          </a>
        </footer>
      </div>
    </section>
  );
}
