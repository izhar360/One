import type { MetadataRoute } from "next";
import { CHANNELS } from "@/data/channels";
import { CONTENT_LAST_MODIFIED, getSiteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return [
    {
      url: siteUrl,
      lastModified: CONTENT_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...CHANNELS.map((channel) => ({
      url: `${siteUrl}/channels/${channel.slug}`,
      lastModified: CONTENT_LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
  ];
}
