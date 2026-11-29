import type { Metadata } from "next";
import { getCustomAudioMap } from "@/lib/audioManifest";
import { OneExperience } from "@/components/OneExperience";
import { ChannelsFieldGuide } from "@/components/ChannelsFieldGuide";
import { buildHomeJsonLd, getSiteUrl, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  const customAudioMap = getCustomAudioMap();
  const jsonLd = buildHomeJsonLd(getSiteUrl());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <OneExperience
        customAudioMap={customAudioMap}
        fieldGuide={<ChannelsFieldGuide />}
      />
    </>
  );
}
