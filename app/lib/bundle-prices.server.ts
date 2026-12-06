import { type CacheInstance, type StorefrontClient, gql } from "@shopify/hydrogen";
import { cacheContext, storefrontClientContext, waitUntilContext } from "~/lib/context";
import { BUNDLE_TIERS } from "~/lib/lp-config";

/**
 * Bundle prices straight from Shopify. Nothing about the discounts is written in
 * the code: for each bundle size the server puts that many bodysuits in a test
 * cart and reads back what Shopify charges after its automatic discounts
 * (Discounts in admin). The cart is never checked out.
 *
 * Results are cached for a few minutes, so a discount changed in admin shows on
 * the page within BUNDLE_PRICE_CACHE_SECONDS.
 */
export const BUNDLE_PRICE_CACHE_SECONDS = 300;

/** What Shopify charges for `quantity` bodysuits, after its automatic discounts. */
export type ShopifyBundlePrice = { quantity: number; total: number };

const BUNDLE_PRICE_CART = gql(`
  mutation BundlePriceCart($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart {
        cost {
          totalAmount {
            amount
          }
        }
      }
      userErrors {
        message
      }
    }
  }
`);

async function priceFromShopify(
  storefrontClient: StorefrontClient,
  variantId: string,
  quantity: number,
): Promise<ShopifyBundlePrice | null> {
  const { data, errors } = await storefrontClient.graphql(BUNDLE_PRICE_CART, {
    variables: { lines: [{ merchandiseId: variantId, quantity }] },
  });
  const amount = data?.cartCreate?.cart?.cost.totalAmount.amount;
  if (errors?.length || data?.cartCreate?.userErrors.length || !amount) {
    console.error(`Bundle price cart for ${quantity} failed: ${JSON.stringify(errors ?? data?.cartCreate?.userErrors)}`);
    return null;
  }
  return { quantity, total: Number.parseFloat(amount) };
}

/**
 * Shopify's price for each bundle size, cached. A size whose lookup fails is left
 * out, and the page then shows it at the full price with no discount claimed.
 */
export async function shopifyBundlePrices({
  storefrontClient,
  cache,
  waitUntil,
  variantId,
  quantities,
}: {
  storefrontClient: StorefrontClient;
  cache: CacheInstance;
  waitUntil: (promise: Promise<unknown>) => void;
  variantId: string;
  quantities: number[];
}): Promise<ShopifyBundlePrice[]> {
  const key = new Request(
    `https://bundle-prices.internal/?variant=${encodeURIComponent(variantId)}&q=${quantities.join(",")}`,
  );
  // The worker's Cache API (Oxygen and local MiniOxygen). Any other cache store is skipped.
  const webCache = "match" in cache && "put" in cache ? (cache as Cache) : null;
  try {
    const hit = await webCache?.match(key);
    if (hit) return (await hit.json()) as ShopifyBundlePrice[];
  } catch {
    // No cache available (local dev): ask Shopify every time.
  }

  const results = await Promise.all(quantities.map((quantity) => priceFromShopify(storefrontClient, variantId, quantity)));
  const prices = results.filter((price): price is ShopifyBundlePrice => Boolean(price));

  if (webCache && prices.length === quantities.length) {
    const response = new Response(JSON.stringify(prices), {
      headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${BUNDLE_PRICE_CACHE_SECONDS}` },
    });
    waitUntil(webCache.put(key, response).catch(() => undefined));
  }
  return prices;
}

/** Shopify's bundle prices for the page's bundle sizes, priced on the first in-stock variant. */
export async function bundlePricesForPage(
  context: { get: <T>(key: import("react-router").RouterContext<T>) => T },
  variants: ReadonlyArray<{ id: string; availableForSale: boolean }>,
): Promise<ShopifyBundlePrice[]> {
  const base = variants.find((variant) => variant.availableForSale) ?? variants[0];
  if (!base) return [];
  return shopifyBundlePrices({
    storefrontClient: context.get(storefrontClientContext),
    cache: context.get(cacheContext),
    waitUntil: context.get(waitUntilContext),
    variantId: base.id,
    quantities: BUNDLE_TIERS.map((tier) => tier.quantity),
  });
}
