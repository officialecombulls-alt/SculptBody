import "~/styles/lp-styles";

import { gql, type PayloadFor } from "@shopify/hydrogen";
import { useCallback, useEffect, useMemo, useState } from "react";
import { data as dataResponse, redirect } from "react-router";

import { BuyBox, type Pick } from "~/components/lp/BuyBox";
import { SaleContext } from "~/components/lp/Countdown";
import { HeroGallery } from "~/components/lp/HeroGallery";
import { VideoReviews } from "~/components/lp/MediaSections";
import { Announcement, Footer, Header, StickyBar } from "~/components/lp/LpChrome";
import {
  type LpImage,
  type LpVariant,
  buildProductModel,
  buildCheckoutLines,
  bundleOffers,
  firstMissingSize,
  formatMoney,
  sizeChoices,
} from "~/components/lp/product";
import { TrustStrip } from "~/components/lp/PearSections";
import { type Review, Reviews, reviewSummary } from "~/components/lp/Reviews";
import { Bento, Faq, FinalCta, ShadeFinder, SizeGuide } from "~/components/lp/Sections";
import { type LpCartLine, useLpCheckout } from "~/components/lp/useLpCheckout";
import { AnalyticsEvent, getAnalytics } from "~/lib/analytics";
import { bundlePricesForPage } from "~/lib/bundle-prices.server";
import { storefrontClientContext } from "~/lib/context";
import { trackCheckoutStart } from "~/lib/meta-pixel";
import { REVIEWS_ES } from "~/lib/reviews-es";
import { REVIEWS_PL } from "~/lib/reviews-pl";
import { type ReviewNode, parseReviews } from "~/lib/shopify-data";
import {
  BRAND,
  BUNDLE_TIERS,
  DEFAULT_BUNDLE_QUANTITY,
  LP_DEFAULT_IMAGES,
  REVIEW_METAOBJECT_TYPE,
  SALE_END,
  SIZE_ATTRIBUTE,
  SIZE_CHART,
} from "~/lib/lp-config";
import { COPY, CopyContext, type LpCopy, langForHandle } from "~/lib/lp-copy";
import { SITE_URL, absoluteUrl, jsonLd, seoTags } from "~/lib/seo";
import { fontPreloads } from "~/styles/font-preloads";

import type { Route } from "./+types/lp";

const LP_PRODUCT_QUERY = gql(`
  query LandingPageProduct($handle: String!, $reviewType: String!) {
    product(handle: $handle) {
      id
      handle
      title
      vendor
      options {
        name
        optionValues {
          name
          swatch {
            color
          }
        }
      }
      images(first: 20) {
        nodes {
          url
          altText
          width
          height
        }
      }
      variants(first: 100) {
        nodes {
          id
          title
          sku
          availableForSale
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
          image {
            url
            altText
            width
            height
          }
        }
      }
      # Section photos, uploaded on the product in Shopify admin (Metafields).
      # Each uploaded photo wins over its slot's default in LP_DEFAULT_IMAGES.
      lpBentoImages: metafield(namespace: "custom", key: "lp_bento_images") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
        references(first: 4) {
          nodes {
            ... on MediaImage {
              image {
                url
                altText
                width
                height
              }
            }
          }
        }
      }
      lpCompressionImage: metafield(namespace: "custom", key: "lp_compression_image") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
      }
      lpBeforeImage: metafield(namespace: "custom", key: "lp_before_image") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
      }
      lpAfterImage: metafield(namespace: "custom", key: "lp_after_image") {
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
      }
    }
    # Customer reviews: "Reviews" metaobject entries in Shopify admin (see parseReviews).
    reviews: metaobjects(type: $reviewType, first: 50) {
      nodes {
        id
        updatedAt
        fields {
          key
          value
          reference {
            ... on Metaobject {
              handle
              fields {
                key
                value
              }
            }
            ... on MediaImage {
              image {
                url
                altText
                width
                height
              }
            }
          }
        }
      }
    }
  }
`);

export const handle = { storeChrome: false };

export const links: Route.LinksFunction = () => fontPreloads;

/** The product name the page shows: the language's own name if it has one, else Shopify's title. */
function displayTitle(copy: LpCopy, title: string) {
  return copy.productTitle ?? title;
}

export function meta({ data }: Route.MetaArgs) {
  if (!data?.product) return [{ title: BRAND.name }, { name: "robots", content: "noindex" }];
  const { product } = data;
  const copy = COPY[data.lang];
  const path = `/products/${product.handle}`;
  const images = product.images.nodes;
  return [
    ...seoTags({
      title: `${displayTitle(copy, product.title)}${copy.meta.titleSuffix}`,
      description: copy.meta.description,
      path,
      image: images[0],
      type: "product",
    }),
    jsonLd(productLd(product, path, copy)),
  ];
}

/** Product, price and breadcrumb for Google (schema.org). */
function productLd(
  product: NonNullable<Route.ComponentProps["loaderData"]>["product"],
  path: string,
  copy: LpCopy,
) {
  const variants = product.variants.nodes;
  const available = variants.filter((variant) => variant.availableForSale);
  const priced = (available.length ? available : variants).map((variant) => Number(variant.price.amount));
  const currency = variants[0]?.price.currencyCode ?? "USD";
  const url = absoluteUrl(path);
  const productData: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${url}#product`,
    name: displayTitle(copy, product.title),
    description: copy.meta.description,
    url,
    image: product.images.nodes.slice(0, 8).map((image) => image.url),
    brand: { "@type": "Brand", name: BRAND.name },
    category: "Apparel & Accessories > Clothing > Underwear & Socks > Shapewear",
    offers: {
      "@type": "Offer",
      url,
      price: priced.length ? Math.min(...priced).toFixed(2) : undefined,
      priceCurrency: currency,
      availability: available.length ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: BRAND.name },
    },
  };
  // No aggregateRating or review data: there are no customer reviews to report yet.
  return {
    "@context": "https://schema.org",
    "@graph": [
      productData,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: copy.meta.breadcrumbHome, item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: displayTitle(copy, product.title), item: url },
        ],
      },
    ],
  };
}

export async function loader({ context, params, request }: Route.LoaderArgs) {
  const handle = params.handle;
  if (!handle) throw new Response("Not Found", { status: 404 });

  const storefrontClient = context.get(storefrontClientContext);
  const { data, errors } = await storefrontClient.graphql(LP_PRODUCT_QUERY, { variables: { handle, reviewType: REVIEW_METAOBJECT_TYPE } });
  if (errors?.length) {
    console.error(`Landing page product query failed: ${errors.map((error) => error.message).join("\n")}`);
  }
  if (!data?.product) throw new Response("Not Found", { status: 404 });

  return {
    product: data.product,
    reviews: parseReviews((data.reviews?.nodes ?? []) as ReviewNode[]),
    bundlePrices: await bundlePricesForPage(context, data.product.variants.nodes),
    saleActive: Date.now() < SALE_END,
    /** "?shade=cocoa" (from the home page's shade cards) preselects that shade. */
    requestedShade: new URL(request.url).searchParams.get("shade"),
    /** Page language, from the handle (/products/esculpido is Spanish). */
    lang: langForHandle(handle),
  };
}

const LP_CHECKOUT_MUTATION = gql(`
  mutation LandingPageCheckout($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart {
        checkoutUrl
      }
      userErrors {
        message
      }
    }
  }
`);

const VARIANT_GID = /^gid:\/\/shopify\/ProductVariant\/\d+$/;

/** Validates the posted lines; returns null for anything malformed. */
function parseLines(raw: FormDataEntryValue | null): LpCartLine[] | null {
  if (typeof raw !== "string") return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 10) return null;
  const lines: LpCartLine[] = [];
  for (const line of parsed as Array<Record<string, unknown>>) {
    const { merchandiseId, quantity, attributes } = line ?? {};
    if (typeof merchandiseId !== "string" || !VARIANT_GID.test(merchandiseId)) return null;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return null;
    // Only the shopper's chart size ("Size: XL") is passed through, so checkout
    // shows the size they picked next to a combined variant size like "XL/XXL".
    const size = Array.isArray(attributes)
      ? (attributes as Array<Record<string, unknown>>).find((attribute) => attribute?.key === SIZE_ATTRIBUTE)?.value
      : undefined;
    const knownSize = SIZE_CHART.some((row) => row.size === size);
    lines.push({ merchandiseId, quantity, attributes: knownSize ? [{ key: SIZE_ATTRIBUTE, value: size as string }] : [] });
  }
  return lines;
}

/**
 * Direct checkout: a fresh cart with only the posted lines, then straight to
 * Shopify checkout through its `checkoutUrl`. No store cart, no cart drawer.
 */
export async function action({ context, request }: Route.ActionArgs) {
  const lines = parseLines((await request.formData()).get("lines"));
  if (!lines) return dataResponse({ error: "Something went wrong. Please try again." }, { status: 400 });

  const storefrontClient = context.get(storefrontClientContext);
  const { data, errors } = await storefrontClient.graphql(LP_CHECKOUT_MUTATION, { variables: { lines } });
  const checkoutUrl = data?.cartCreate?.cart?.checkoutUrl;
  if (!checkoutUrl) {
    const messages = [...(errors ?? []), ...(data?.cartCreate?.userErrors ?? [])].map((error) => error.message);
    console.error(`Landing page checkout failed: ${messages.join("\n")}`);
    return dataResponse(
      { error: data?.cartCreate?.userErrors?.[0]?.message ?? "Checkout is unavailable right now. Please try again." },
      { status: 502 },
    );
  }
  return redirect(checkoutUrl);
}

const MAX_PICKS = Math.max(...BUNDLE_TIERS.map((tier) => tier.quantity));

export default function LandingPage({ loaderData }: Route.ComponentProps) {
  const { product, saleActive, requestedShade, bundlePrices } = loaderData;
  const copy = COPY[loaderData.lang] ?? COPY.en;
  // Translated pages show a fixed, translated copy of the reviews (reviews-es.ts,
  // reviews-pl.ts) and no video reviews.
  const translated = loaderData.lang !== "en";
  const reviews = { en: loaderData.reviews, es: REVIEWS_ES, pl: REVIEWS_PL }[loaderData.lang] ?? loaderData.reviews;
  const title = displayTitle(copy, product.title);
  const variants = product.variants.nodes as LpVariant[];
  // Shade names and shade-guide lines in the page's language; checkout keeps Shopify's values.
  const model = useMemo(() => {
    const built = buildProductModel(product.options, variants);
    return {
      ...built,
      shades: built.shades.map((shade) => ({ ...shade, ...copy.shades[shade.name.trim().toLowerCase()] })),
    };
  }, [product.options, variants, copy]);

  // Bundle prices come from the first available variant's Shopify price and
  // compare-at price; automatic discounts charge the bundle price at checkout.
  const baseVariant = variants.find((variant) => variant.availableForSale) ?? variants[0];
  const offers = useMemo(
    () =>
      baseVariant
        ? bundleOffers(
            BUNDLE_TIERS.map((tier) => ({ ...tier, ...copy.tiers[tier.quantity] })),
            baseVariant,
            bundlePrices,
          )
        : [],
    [baseVariant, bundlePrices, copy],
  );
  const maxSavePercent = offers.reduce<number | null>(
    (best, offer) => (offer.savePercent && offer.savePercent > (best ?? 0) ? offer.savePercent : best),
    null,
  );
  const best = offers[offers.length - 1];
  const fromPrice = best ? formatMoney(best.each, best.currencyCode) : null;

  const linkedShade = requestedShade
    ? model.shades.find((candidate) => candidate.name.toLowerCase() === requestedShade.trim().toLowerCase())
    : undefined;
  const firstShade = linkedShade?.name ?? model.shades[0]?.name ?? null;
  /**
   * Every bodysuit starts with no size ("Select size"): the shopper must choose each
   * one. Sizes already chosen are kept when the bundle changes.
   */
  const choices = useMemo(() => sizeChoices(model), [model]);
  const [shade, setShade] = useState<string | null>(firstShade);
  const [quantity, setQuantity] = useState(DEFAULT_BUNDLE_QUANTITY);
  const [picks, setPicks] = useState<Pick[]>(() =>
    Array.from({ length: MAX_PICKS }, () => ({ shade: firstShade, size: "" })),
  );
  const [invalidPick, setInvalidPick] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const selected = offers.find((offer) => offer.quantity === quantity) ?? offers[0];
  const { checkout, pending, error: checkoutError } = useLpCheckout();

  const clearError = () => {
    setInvalidPick(null);
    setFormError(null);
  };

  /** The main shade picker (and the shade finder) set every bodysuit in the bundle. */
  const chooseShadeForAll = useCallback((name: string) => {
    setShade(name);
    setPicks((current) => current.map((pick) => ({ ...pick, shade: name })));
  }, []);

  const chosenPicks = selected ? picks.slice(0, selected.quantity) : [];
  const missingSize = firstMissingSize(model, chosenPicks);

  /** Scrolls to the first bodysuit without a size and marks its menu. */
  const showMissingSize = (index: number) => {
    setInvalidPick(index);
    setFormError(selected && selected.quantity > 1 ? copy.errors.chooseSizeFor(index + 1) : copy.errors.chooseSize);
    const field = document.getElementById(`size${index}`);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    field?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    field?.focus({ preventScroll: true });
  };

  const buy = () => {
    if (!selected) return;
    const result = buildCheckoutLines(model, choices, chosenPicks);
    if (!result.ok) {
      if (result.reason === "missing-size") return showMissingSize(result.index);
      setInvalidPick(result.index);
      setFormError(copy.errors.soldOut(result.index + 1));
      return;
    }
    clearError();
    trackCheckoutStart({
      value: selected.total,
      currency: selected.currencyCode,
      numItems: selected.quantity,
      contentIds: result.lines.map((line) => line.merchandiseId),
    });
    checkout(result.lines);
  };

  const shadeModel = model.shades.find((option) => option.name === shade);

  // Product view for Shopify analytics (and, through it, the Meta Pixel's ViewContent).
  useEffect(() => {
    if (!baseVariant) return;
    getAnalytics()?.publish(AnalyticsEvent.PRODUCT_VIEWED, {
      products: [
        {
          id: product.id,
          title: product.title,
          // Storefront API money; the bus types the currency as Shopify's currency-code enum.
          price: baseVariant.price as PayloadFor<"product_viewed">["products"][number]["price"],
          vendor: product.vendor,
          variantId: baseVariant.id,
          variantTitle: baseVariant.title,
          quantity: 1,
          sku: baseVariant.sku ?? null,
        },
      ],
    });
  }, [product.id]);

  return (
    <CopyContext.Provider value={copy}>
    <SaleContext.Provider value={saleActive}>
      <div className="lp" lang={copy.lang}>
        <a className="skip" href="#buy">
          {copy.nav.skipToBundle}
        </a>
        <Announcement maxSavePercent={maxSavePercent} />
        <Header hasReviews={Boolean(reviewSummary(reviews))} />
        <main id="main-content">
          <section className="wrap grid hero" id="buy" aria-labelledby="pname">
            <HeroGallery images={product.images.nodes} shade={shadeModel} title={title} showShadeFirst={Boolean(linkedShade)} />
            <BuyBox
              title={title}
              rating={reviewSummary(reviews)}
              model={model}
              shade={shade}
              onShade={(name) => {
                chooseShadeForAll(name);
                clearError();
              }}
              offers={offers}
              selected={selected}
              onSelect={(next) => {
                setQuantity(next);
                clearError();
              }}
              picks={picks}
              sizeChoices={choices}
              onPickShade={(index, name) => {
                setShade(name);
                setPicks((current) => current.map((pick, i) => (i === index ? { ...pick, shade: name } : pick)));
                clearError();
              }}
              onPickSize={(index, size) => {
                setPicks((current) => current.map((pick, i) => (i === index ? { ...pick, size } : pick)));
                clearError();
              }}
              invalidPick={invalidPick}
              error={formError ?? checkoutError ?? null}
              onBuy={buy}
              sizesComplete={missingSize === -1}
              pending={pending}
            />
          </section>
          {translated ? null : <VideoReviews />}
          <Bento images={[...LP_DEFAULT_IMAGES.bento]} />
          <ShadeFinder
            shades={model.shades}
            fromPrice={fromPrice}
            onChoose={(name) => {
              chooseShadeForAll(name);
              const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              document.getElementById("buy")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
              window.setTimeout(() => {
                document
                  .querySelector<HTMLInputElement>(`input[name="shade"][value="${CSS.escape(name)}"]`)
                  ?.focus({ preventScroll: true });
              }, 400);
            }}
          />
          <SizeGuide />
          <Reviews reviews={reviews} />
          <Faq offers={offers} />
          <FinalCta best={best} />
          <TrustStrip />
        </main>
        <Footer />
        <StickyBar label={fromPrice ? copy.sticky.from(fromPrice) : title} watchId="atc" />
      </div>
    </SaleContext.Provider>
    </CopyContext.Provider>
  );
}
