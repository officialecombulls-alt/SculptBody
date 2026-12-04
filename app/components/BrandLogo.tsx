import { shopifyImageUrl } from "~/lib/image";
import { BRAND } from "~/lib/lp-config";

/**
 * The Sculptbody horizontal logo at a given display height. The 2400 px original
 * stays on the Shopify CDN; the browser gets a copy sized for 1x/2x/3x screens.
 * `onDark` switches to the Ivory version for dark backgrounds (footer).
 */
export function BrandLogo({ height, onDark = false, lazy = false }: { height: number; onDark?: boolean; lazy?: boolean }) {
  const { src, srcOnDark, width: originalWidth, height: originalHeight } = BRAND.logo;
  const url = onDark ? srcOnDark : src;
  const width = Math.round((height * originalWidth) / originalHeight);
  const at = (scale: number) => shopifyImageUrl(url, { width: Math.min(originalWidth, width * scale) });
  return (
    <img
      src={at(2)}
      srcSet={`${at(1)} 1x, ${at(2)} 2x, ${at(3)} 3x`}
      alt={BRAND.name}
      width={width}
      height={height}
      loading={lazy ? "lazy" : undefined}
      decoding="async"
    />
  );
}
