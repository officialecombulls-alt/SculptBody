import {
  createShopifyRequestContext,
  createStorefrontClient,
  gql,
  handleShopifyRedirects,
  handleShopifyRoutes,
  type ShopifyScriptsShop,
} from "@shopify/hydrogen";
import { ShopifyScripts } from "@shopify/hydrogen/react";
import { useEffect } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useMatches,
  useRouteLoaderData,
} from "react-router";

import { AnalyticsEvent, getAnalytics } from "~/lib/analytics";
import { envContext, storefrontClientContext } from "~/lib/context";
import { META_PIXEL_ID, startMetaPixel } from "~/lib/meta-pixel";
import { i18n } from "~/lib/i18n";
import { BRAND } from "~/lib/lp-config";
import { routeTemplates } from "~/lib/route-templates";
import { INDEXED_HOSTS } from "~/lib/seo";

import type { Route } from "./+types/root";

/**
 * One request-scoped Storefront client per request. Hydrogen-owned routes
 * (SFAPI proxy, /checkout, cart permalinks, /admin…) are answered before
 * routing; Shopify URL redirects run only after a 404.
 */
export const middleware: Route.MiddlewareFunction[] = [
  async ({ context, request }, next) => {
    const env = context.get(envContext);
    const requestContext = createShopifyRequestContext({ request, i18n });
    const storefrontClient = createStorefrontClient({
      type: "public",
      requestContext,
      config: {
        storeDomain: env.PUBLIC_STORE_DOMAIN,
        publicStorefrontToken: env.PUBLIC_STOREFRONT_API_TOKEN || undefined,
      },
    });

    const shopifyRoute = handleShopifyRoutes({
      request,
      requestContext,
      storefrontClient,
      routeTemplates,
      handlers: [],
    });
    if (shopifyRoute) return shopifyRoute;

    context.set(storefrontClientContext, storefrontClient);

    const response = await next();
    if (response.status === 404) {
      const redirect = await handleShopifyRedirects({ request, routeTemplates, storefrontClient });
      if (redirect) return redirect;
    }
    requestContext.applyResponseHeaders(response.headers);
    // Previews and the myshopify.dev address stay out of search results; only sculptbody.shop is indexed.
    if (!INDEXED_HOSTS.includes(new URL(request.url).hostname)) {
      try {
        response.headers.set("X-Robots-Tag", "noindex");
      } catch {
        // Some responses (e.g. redirects) have read-only headers; nothing to index there anyway.
      }
    }
    return response;
  },
];

const SHOP_ID_QUERY = gql(`
  query ShopIdForAnalytics {
    shop {
      id
    }
  }
`);

/**
 * Shop identifiers for Shopify's scripts (analytics, consent banner, Customer Privacy
 * API) and the Meta Pixel ID. Only public values: these reach the browser.
 */
export async function loader({ context }: Route.LoaderArgs) {
  const env = context.get(envContext);
  let shopId = env.SHOP_ID ?? null;
  if (!shopId) {
    const { data } = await context.get(storefrontClientContext).graphql(SHOP_ID_QUERY);
    shopId = data?.shop.id ?? null;
  }
  const shop: ShopifyScriptsShop | null = shopId
    ? { shopId, storefrontId: env.PUBLIC_STOREFRONT_ID || "0", myshopifyDomain: env.PUBLIC_STORE_DOMAIN }
    : null;
  return { shop, metaPixelId: env.PUBLIC_META_PIXEL_ID || META_PIXEL_ID };
}

/** Page views on every navigation, and the Meta Pixel once the analytics bus exists. */
function AnalyticsTracker({ metaPixelId }: { metaPixelId: string | null }) {
  const location = useLocation();
  useEffect(() => {
    startMetaPixel(metaPixelId);
  }, [metaPixelId]);
  useEffect(() => {
    getAnalytics()?.publish(AnalyticsEvent.PAGE_VIEWED);
  }, [location.pathname, location.search]);
  return null;
}

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/svg+xml", href: BRAND.favicon },
  { rel: "alternate icon", href: "/favicon.ico" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const root = useRouteLoaderData<typeof loader>("root");
  const shop = root?.shop ?? null;
  // A page can set its own language (the Spanish product page returns lang: "es").
  const lang =
    useMatches()
      .map((match) => (match.loaderData as { lang?: string } | undefined)?.lang)
      .find(Boolean) ?? "en";
  return (
    <html lang={lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        {shop ? (
          <ShopifyScripts
            shop={shop}
            i18n={{ language: "EN", country: "US", currency: "USD" }}
            consent={{ mode: "default-banner" }}
            analytics={{ channel: shop.storefrontId === "0" ? "headless" : "hydrogen" }}
          />
        ) : null}
      </head>
      <body>
        {shop ? <AnalyticsTracker metaPixelId={root?.metaPixelId ?? null} /> : null}
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Something went wrong";
  let details = "Please try again in a moment.";
  if (isRouteErrorResponse(error) && error.status === 404) {
    message = "Page not found";
    details = "The page you're looking for isn't here.";
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
  }
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "64px 24px", maxWidth: 560, margin: "0 auto" }}>
      <h1>{message}</h1>
      <p>{details}</p>
      <p>
        <a href="/">Go to the shop</a>
      </p>
    </main>
  );
}
