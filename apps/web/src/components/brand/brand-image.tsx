import Image, { type ImageProps } from "next/image";

/** Local /public/brand assets — skip the image optimizer (avoids 400s on some standalone hosts). */
export function BrandImage(props: ImageProps) {
  return <Image {...props} unoptimized />;
}
