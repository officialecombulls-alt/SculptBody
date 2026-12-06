import { AnalyticsEvent, type StorefrontAnalytics } from "@shopify/hydrogen";

export { AnalyticsEvent };

let bus: StorefrontAnalytics | null = null;

/**
 * The page's Shopify analytics bus, created by <ShopifyScripts> in root.tsx.
 * Browser only: returns null during server rendering or before the scripts start.
 */
export function getAnalytics(): StorefrontAnalytics | null {
  if (typeof window === "undefined") return null;
  bus ??= window.Shopify?.analytics ?? null;
  return bus;
}
