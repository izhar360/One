import {
  CHANNEL_FAQS,
  CHANNELS,
  type ChannelDefinition,
} from "@/data/channels";

export const SITE_NAME = "one";
export const SITE_BRAND_LABEL = "one — The Dial";
export const SITE_TITLE =
  "Ram Dass: Channels of Consciousness — Interactive Dial | one";
export const SITE_TITLE_TEMPLATE = "%s | one — Ram Dass Channels";
export const SITE_DESCRIPTION =
  "Turn the vintage dial through Ram Dass’s six channels of consciousness: Physical Body, Psychology, Astral Identity, Soul, The One, and The Void.";

export const SITE_KEYWORDS = [
  "Ram Dass",
  "Channels of Consciousness",
  "Ram Dass channels of consciousness",
  "six channels of consciousness",
  "Be Here Now",
  "interactive meditation",
  "nonduality",
  "spiritual awakening",
  "layers of awareness",
  "contemplative web experience",
  "The One",
  "The Void",
];

/** Deterministic ISO timestamp so static metadata/sitemap routes stay cache-friendly */
export const CONTENT_LAST_MODIFIED = "2026-11-29T00:00:00.000Z";

function normalizeOrigin(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Resolves the canonical origin across Vercel Production, Preview, and local dev.
 * Uses `VERCEL_PROJECT_PRODUCTION_URL` so free `*.vercel.app` deployments get
 * accurate canonical URLs, Open Graph tags, and sitemap entries automatically.
 */
export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  }
  if (process.env.VERCEL_URL) {
    return normalizeOrigin(process.env.VERCEL_URL);
  }
  return "http://localhost:3000";
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildHomeJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: SITE_BRAND_LABEL,
        description: SITE_DESCRIPTION,
        inLanguage: "en-US",
      },
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/#app`,
        name: SITE_TITLE,
        url: siteUrl,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript and HTML5 Canvas",
        isAccessibleForFree: true,
        description: SITE_DESCRIPTION,
        about: {
          "@type": "Person",
          name: "Ram Dass",
          alternateName: "Richard Alpert",
        },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/#channels`,
        name: "Ram Dass Six Channels of Consciousness",
        numberOfItems: CHANNELS.length,
        itemListElement: CHANNELS.map((ch) => ({
          "@type": "ListItem",
          position: ch.id,
          name: `${ch.code}: ${ch.name} — ${ch.subtitle}`,
          description: ch.plainMeaning,
          url: `${siteUrl}/channels/${ch.slug}`,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: CHANNEL_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function buildChannelJsonLd(
  channel: ChannelDefinition,
  siteUrl: string
) {
  const channelUrl = `${siteUrl}/channels/${channel.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "one — The Dial",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: `${channel.code}: ${channel.name}`,
            item: channelUrl,
          },
        ],
      },
      {
        "@type": "Article",
        "@id": `${channelUrl}#article`,
        headline: channel.seoTitle,
        description: channel.seoDescription,
        url: channelUrl,
        datePublished: CONTENT_LAST_MODIFIED,
        dateModified: CONTENT_LAST_MODIFIED,
        inLanguage: "en-US",
        isPartOf: {
          "@id": `${siteUrl}/#website`,
        },
        about: {
          "@type": "Person",
          name: "Ram Dass",
        },
        articleSection: "Channels of Consciousness",
        keywords: channel.keywords.join(", "),
      },
    ],
  };
}
