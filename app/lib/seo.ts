import { shopifyImageUrl } from "~/lib/image";
import { BRAND } from "~/lib/lp-config";

/**
 * Search engine and link-preview tags. Every page points its canonical URL at the
 * live domain, so preview deployments and the myshopify.dev address never compete
 * with sculptbodywears.store in search results.
 */
export const SITE_URL = "https://sculptbodywears.store";

/** Hosts that should be indexed. Any other host (previews, myshopify.dev, localhost) gets noindex. */
export const INDEXED_HOSTS = ["sculptbodywears.store", "www.sculptbodywears.store"];

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

type SeoImage = { url: string; altText?: string | null } | null | undefined;

/**
 * Title, description, canonical link, Open Graph and Twitter tags for one page.
 * `path` is the page's own path without a query string.
 */
export function seoTags({
  title,
  description,
  path,
  image,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: SeoImage;
  type?: "website" | "product";
}) {
  const url = absoluteUrl(path);
  const tags: Record<string, string>[] = [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:site_name", content: BRAND.name },
    { property: "og:type", content: type },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:locale", content: "en_US" },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
  if (image) {
    const src = shopifyImageUrl(image.url, { width: 1200, height: 630, crop: "center" });
    tags.push(
      { property: "og:image", content: src },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: image.altText || title },
      { name: "twitter:image", content: src },
    );
  }
  return tags;
}

/** Structured data (schema.org JSON-LD) as a React Router meta descriptor. */
export function jsonLd(data: Record<string, unknown>) {
  return { "script:ld+json": data };
}

/** Who runs the store and what the site is called; shown by Google next to results. */
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: BRAND.name,
        url: `${SITE_URL}/`,
        logo: BRAND.logo.src,
        email: BRAND.email,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: BRAND.email,
          availableLanguage: "English",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: BRAND.name,
        url: `${SITE_URL}/`,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
      },
    ],
  };
}
