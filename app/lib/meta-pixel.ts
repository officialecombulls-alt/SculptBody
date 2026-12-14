import { AnalyticsEvent, getAnalytics } from "~/lib/analytics";

/**
 * Meta (Facebook) Pixel, fed by Hydrogen's analytics bus.
 *
 * - The pixel ID is META_PIXEL_ID below; the PUBLIC_META_PIXEL_ID environment variable
 *   overrides it (root loader).
 * - Nothing loads from Meta until Shopify's Customer Privacy API says the visitor allows
 *   marketing. The bus itself only delivers events once analytics consent is given.
 * - page_viewed → PageView, product_viewed → ViewContent.
 * - The Buy now click sends AddToCart (trackAddToCart) before the browser leaves for
 *   Shopify checkout.
 * - InitiateCheckout and Purchase are never sent from here: the Facebook & Instagram
 *   sales channel sends them from Shopify's checkout, so they would count twice.
 */

/**
 * Sculptbody's pixel: the one the Facebook & Instagram sales channel uses at checkout.
 * The two must match. Public: it appears in every page's tracking requests.
 */
export const META_PIXEL_ID = "1182703721294130";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  loaded: boolean;
  version: string;
  push: Fbq;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let pixelId: string | null = null;
let loaded = false;

function marketingAllowed(): boolean {
  try {
    return Boolean(window.Shopify?.customerPrivacy?.marketingAllowed());
  } catch {
    return false;
  }
}

/** Loads Meta's script and initialises the pixel. Only runs once, and only with marketing consent. */
function ensurePixel(): boolean {
  if (loaded) return true;
  if (!pixelId || !marketingAllowed()) return false;
  if (!window.fbq) {
    // Meta's standard loader, written out: queue calls until fbevents.js arrives.
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq ??= fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  window.fbq("init", pixelId);
  loaded = true;
  return true;
}

function track(event: string, data?: Record<string, unknown>) {
  if (!ensurePixel()) return;
  if (data) window.fbq?.("track", event, data);
  else window.fbq?.("track", event);
}

/** "gid://shopify/ProductVariant/123" → "123" (the ID the Facebook & Instagram channel uses). */
function legacyId(gid: string): string {
  return gid.split("/").pop() ?? gid;
}

let removeDestination: (() => void) | null = null;

/** Registers the pixel as an analytics destination. Call once in the browser. */
export function startMetaPixel(id: string | null | undefined) {
  const analytics = getAnalytics();
  if (!id || !analytics || removeDestination) return;
  pixelId = id;
  removeDestination = analytics.addDestination({
    name: "meta-pixel",
    setup: ({ subscribe }) => {
      const offPage = subscribe(AnalyticsEvent.PAGE_VIEWED, () => track("PageView"));
      const offProduct = subscribe(AnalyticsEvent.PRODUCT_VIEWED, (payload) => {
        const products = payload.products ?? [];
        const first = products[0];
        track("ViewContent", {
          content_ids: products.map((product) => legacyId(product.variantId || product.id)),
          content_type: "product",
          content_name: first?.title,
          value: first ? Number(first.price.amount) : undefined,
          currency: first?.price.currencyCode ?? "USD",
        });
      });
      return () => {
        offPage();
        offProduct();
      };
    },
  });
}

/**
 * The Buy now click: AddToCart for the bundle being bought.
 * Sent only when the pixel is running (marketing consent given).
 */
export function trackAddToCart({
  value,
  currency,
  numItems,
  contentIds,
}: {
  value: number;
  currency: string;
  numItems: number;
  contentIds: string[];
}) {
  if (typeof window === "undefined") return;
  track("AddToCart", {
    value: Number(value.toFixed(2)),
    currency,
    num_items: numItems,
    content_ids: contentIds.map(legacyId),
    content_type: "product",
  });
}
