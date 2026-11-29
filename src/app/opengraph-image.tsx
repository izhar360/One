import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/ogCard";

export const alt =
  "one — Interactive Ram Dass Channels of Consciousness retro television dial";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgCard();
}
