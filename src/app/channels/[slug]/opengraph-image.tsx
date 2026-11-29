import { CHANNELS, getChannelBySlug } from "@/data/channels";
import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/ogCard";

export const alt = "Ram Dass Channel of Consciousness";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return CHANNELS.map((channel) => ({ slug: channel.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const channel = getChannelBySlug(slug);
  return renderOgCard(channel);
}
