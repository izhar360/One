import { renderDialIcon } from "@/lib/ogCard";

export const size = {
  width: 192,
  height: 192,
};

export const contentType = "image/png";

export default function Icon() {
  return renderDialIcon(192, 40, true);
}
