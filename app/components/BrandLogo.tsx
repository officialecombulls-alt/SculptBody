import { shopifyImageUrl } from "~/lib/image";
import { BRAND } from "~/lib/lp-config";

/**
 * The Sculptbodywears wordmark at a given display height. The 1200 px original stays
 * on the Shopify CDN; the browser gets a copy sized for 1x/2x/3x screens.
 */
export function BrandLogo({ height, lazy = false }: { height: number; lazy?: boolean }) {
  const { src: url, width: originalWidth, height: originalHeight } = BRAND.logo;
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
