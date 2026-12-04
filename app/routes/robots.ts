import { SITE_URL } from "~/lib/seo";

/** Crawl rules: keep checkout, cart and Hydrogen endpoints out of search engines. */
const RULES = `User-agent: *
Disallow: /admin
Disallow: /cart
Disallow: /account
Disallow: /checkout
Disallow: /buy/
Disallow: /api/
Disallow: /__shopify

# Google AdsBot ignores the "*" group and follows only groups that name it.
User-agent: adsbot-google
Disallow: /cart
Disallow: /account
Disallow: /checkout

Sitemap: ${SITE_URL}/sitemap.xml
`;

export function loader() {
  return new Response(RULES, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
