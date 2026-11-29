import { renderDialIcon } from "@/lib/ogCard";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return renderDialIcon(180, 0, false);
}
