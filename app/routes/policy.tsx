import "~/styles/lp-styles";

import { gql } from "@shopify/hydrogen";

import { LpPage } from "~/components/lp/LpChrome";
import { storefrontClientContext } from "~/lib/context";
import { DEFAULT_POLICIES } from "~/lib/default-policies";
import { BRAND, LP_PATH, SALE_END } from "~/lib/lp-config";
import { seoTags } from "~/lib/seo";
import { fontPreloads } from "~/styles/font-preloads";

import type { Route } from "./+types/policy";

/**
 * Store policies (/policies/refund-policy, shipping-policy, privacy-policy,
 * terms-of-service), written in Shopify admin under Settings → Policies.
 */
const POLICY_QUERY = gql(`
  query StorePolicies {
    shop {
      privacyPolicy {
        ...PolicyFields
      }
      refundPolicy {
        ...PolicyFields
      }
      shippingPolicy {
        ...PolicyFields
      }
      termsOfService {
        ...PolicyFields
      }
    }
  }
  fragment PolicyFields on ShopPolicy {
    handle
    title
    body
  }
`);

export const handle = { storeChrome: false };

export const links: Route.LinksFunction = () => fontPreloads;

/**
 * Policies pasted as plain text start each section with a short title line
 * ("<p>What we refund<br>…"). Bold that line so sections read as headings.
 */
function boldSectionTitles(html: string): string {
  return html.replace(/<p>([^<]{2,60}?)<br\s*\/?>/g, (match, title: string) =>
    /[.,:;!?]\s*$/.test(title) || title.trim().startsWith("-") ? match : `<p><strong>${title}</strong><br>`,
  );
}

export function meta({ data, params }: Route.MetaArgs) {
  const title = data?.policy.title ?? "Policy";
  return seoTags({
    title: `${title} | ${BRAND.name}`,
    description: `${title} for ${BRAND.name}, the seamless shapewear store.`,
    path: `/policies/${params.handle}`,
  });
}

export async function loader({ context, params }: Route.LoaderArgs) {
  const storefrontClient = context.get(storefrontClientContext);
  const { data, errors } = await storefrontClient.graphql(POLICY_QUERY);
  if (errors?.length) console.error(`Policy query failed: ${errors.map((e) => e.message).join("\n")}`);
  const shop = data?.shop;
  const saved = [shop?.privacyPolicy, shop?.refundPolicy, shop?.shippingPolicy, shop?.termsOfService].find(
    (candidate) => candidate?.handle === params.handle,
  );
  // A policy saved in Settings → Policies always wins. Until then the refund,
  // shipping and terms pages show the built-in text (app/lib/default-policies.ts).
  const policy = saved ?? (params.handle ? DEFAULT_POLICIES[params.handle] : undefined);
  if (!policy) throw new Response("Not Found", { status: 404 });
  return { policy: { ...policy, body: boldSectionTitles(policy.body) }, saleActive: Date.now() < SALE_END };
}

export default function PolicyRoute({ loaderData }: Route.ComponentProps) {
  const { policy, saleActive } = loaderData;
  return (
    <LpPage title={policy.title} home={LP_PATH} saleActive={saleActive}>
      {/* Policy HTML is written by the merchant in Shopify admin. */}
      <div className="policy-body" dangerouslySetInnerHTML={{ __html: policy.body }} />
    </LpPage>
  );
}
