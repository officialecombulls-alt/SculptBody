import type { Route } from "./+types/lp-redirect";

/**
 * Old landing page address /lp/<handle>: permanently moved to /products/<handle>.
 * Ads, bookmarks and shared links keep working, with their ad parameters
 * (utm_*, fbclid, gclid, ?shade=) carried over.
 */
export function loader({ params, request }: Route.LoaderArgs) {
  const { search } = new URL(request.url);
  throw new Response(null, {
    status: 301,
    headers: { Location: `/products/${encodeURIComponent(params.handle)}${search}` },
  });
}

export default function LpRedirect() {
  return null;
}
