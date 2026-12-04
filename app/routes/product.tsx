import { LP_PRODUCT_HANDLE, redirectToLandingPage } from "~/lib/lp-config";

import type { Route } from "./+types/product";

/** The bodysuit sells through its landing page; other handles go to their own landing page. */
export function loader({ params, request }: Route.LoaderArgs) {
  if (params.handle === LP_PRODUCT_HANDLE) throw redirectToLandingPage(request);
  const { search } = new URL(request.url);
  throw new Response(null, { status: 302, headers: { Location: `/lp/${params.handle}${search}` } });
}

export default function Product() {
  return null;
}
