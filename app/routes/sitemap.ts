import { LP_PATH } from "~/lib/lp-config";
import { absoluteUrl } from "~/lib/seo";

/** The pages search engines should find. Listed in robots.txt; submit it in Google Search Console. */
const PAGES: { path: string; priority: string; changefreq: string }[] = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: LP_PATH, priority: "0.9", changefreq: "weekly" },
  { path: "/contact", priority: "0.4", changefreq: "yearly" },
  { path: "/policies/shipping-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/policies/refund-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/policies/privacy-policy", priority: "0.2", changefreq: "yearly" },
  { path: "/policies/terms-of-service", priority: "0.2", changefreq: "yearly" },
];

export function loader() {
  const urls = PAGES.map(
    (page) =>
      `  <url>\n    <loc>${absoluteUrl(page.path)}</loc>\n    <changefreq>${page.changefreq}</changefreq>\n    <priority>${page.priority}</priority>\n  </url>`,
  ).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
