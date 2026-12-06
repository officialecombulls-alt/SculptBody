import "~/styles/lp-styles";

import { gql } from "@shopify/hydrogen";
import { useCallback, useMemo, useState } from "react";
import { data as dataResponse, redirect } from "react-router";

import { BuyBox, type Pick } from "~/components/lp/BuyBox";
import { SaleContext } from "~/components/lp/Countdown";
import { HeroGallery } from "~/components/lp/HeroGallery";
import { Announcement, Footer, Header, StickyBar } from "~/components/lp/LpChrome";
import {
  type LpImage,
  type LpVariant,
  buildProductModel,
  bundleOffers,
  findVariant,
  formatMoney,
  sizeChoices,
  variantSizeFor,
} from "~/components/lp/product";
import { Compression, TrustStrip } from "~/components/lp/PearSections";
import { type Review, Reviews, reviewSummary } from "~/components/lp/Reviews";
import { BeforeAfter, Bento, Faq, FinalCta, ShadeFinder, SizeGuide } from "~/components/lp/Sections";
import { type LpCartLine, useLpCheckout } from "~/components/lp/useLpCheckout";
import { bundlePricesForPage } from "~/lib/bundle-prices.server";
import { storefrontClientContext } from "~/lib/context";
import { type ReviewNode, metafieldImage, metafieldImages, parseReviews, withDefaults } from "~/lib/shopify-data";
import {
  BRAND,
  TEST_RATING,
  BUNDLE_TIERS,
  DEFAULT_BUNDLE_QUANTITY,
  LP_DEFAULT_IMAGES,
  REVIEW_METAOBJECT_TYPE,
  SALE_END,
  SIZE_ATTRIBUTE,
  SIZE_CHART,
} from "~/lib/lp-config";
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

const LP_DESCRIPTION =
  "Seamless shaping bodysuit with built-in cups, light tummy and waist control and mid-thigh legs that stop chafing. Wear it all day under dresses and jeans. Cocoa, Carbon Black and Blush Pink, XS to 3XL. Delivered in 5–8 days, with a 28-day money-back guarantee.";

export function meta({ data }: Route.MetaArgs) {
  if (!data?.product) return [{ title: BRAND.name }, { name: "robots", content: "noindex" }];
  const { product, reviews } = data;
  const path = `/products/${product.handle}`;
  const images = product.images.nodes;
  return [
    ...seoTags({
      title: `${product.title}: Seamless Shapewear with Built-in Bra`,
      description: LP_DESCRIPTION,
      path,
      image: images[0],
      type: "product",
    }),
    jsonLd(productLd(product, reviews, path)),
  ];
}

/** Product, price and breadcrumb for Google (schema.org). */
function productLd(
  product: NonNullable<Route.ComponentProps["loaderData"]>["product"],
  reviews: Review[],
  path: string,
) {
  const variants = product.variants.nodes;
  const available = variants.filter((variant) => variant.availableForSale);
  const priced = (available.length ? available : variants).map((variant) => Number(variant.price.amount));
  const currency = variants[0]?.price.currencyCode ?? "USD";
  const url = absoluteUrl(path);
  const productData: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.title,
    description: LP_DESCRIPTION,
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
  // Star ratings in search results come only from the real reviews on the page,
  // and never while the pre-launch TEST_RATING is switched on.
  if (!TEST_RATING && reviews.length) {
    const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    productData.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: average.toFixed(1),
      reviewCount: reviews.length,
      bestRating: 5,
      worstRating: 1,
    };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      productData,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: product.title, item: url },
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
  const { product, reviews, saleActive, requestedShade, bundlePrices } = loaderData;
  const variants = product.variants.nodes as LpVariant[];
  const model = useMemo(() => buildProductModel(product.options, variants), [product.options, variants]);

  // Bundle prices come from the first available variant's Shopify price and
  // compare-at price; automatic discounts charge the bundle price at checkout.
  const baseVariant = variants.find((variant) => variant.availableForSale) ?? variants[0];
  const offers = useMemo(() => (baseVariant ? bundleOffers(BUNDLE_TIERS, baseVariant, bundlePrices) : []), [baseVariant, bundlePrices]);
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
  /** Every bodysuit starts on the first size option (customers change it per bodysuit). */
  const choices = useMemo(() => sizeChoices(model), [model]);
  const firstSize = choices.find((choice) => choice.variantSize)?.label ?? "";
  const [shade, setShade] = useState<string | null>(firstShade);
  const [quantity, setQuantity] = useState(DEFAULT_BUNDLE_QUANTITY);
  const [picks, setPicks] = useState<Pick[]>(() =>
    Array.from({ length: MAX_PICKS }, () => ({ shade: firstShade, size: firstSize })),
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

  const buy = () => {
    if (!selected) return;
    const chosen = picks.slice(0, selected.quantity);
    if (model.sizes.length) {
      const missing = chosen.findIndex((pick) => !pick.size);
      if (missing > -1) {
        setInvalidPick(missing);
        setFormError(selected.quantity > 1 ? `Choose a size for bodysuit ${missing + 1}.` : "Choose your size.");
        document.getElementById(`size${missing}`)?.focus();
        return;
      }
    }
    // One line per variant and picked size, so "XL" and "2XL" (both shipped as
    // "XL/XXL") each show the size the shopper chose in checkout.
    const lines = new Map<string, LpCartLine>();
    for (const [index, pick] of chosen.entries()) {
      const variantSize = variantSizeFor(choices, pick.size);
      const variant = model.variants.length === 1 ? model.variants[0] : findVariant(model, pick.shade, variantSize);
      if (!variant || !variant.availableForSale) {
        setInvalidPick(index);
        setFormError(`Bodysuit ${index + 1} is sold out in that shade and size. Please choose another.`);
        return;
      }
      const showSize = pick.size && variantSize && pick.size !== variantSize;
      const key = `${variant.id}|${showSize ? pick.size : ""}`;
      const line = lines.get(key);
      if (line) line.quantity += 1;
      else
        lines.set(key, {
          merchandiseId: variant.id,
          quantity: 1,
          attributes: showSize ? [{ key: SIZE_ATTRIBUTE, value: pick.size }] : [],
        });
    }
    clearError();
    checkout([...lines.values()]);
  };

  const shadeModel = model.shades.find((option) => option.name === shade);

  return (
    <SaleContext.Provider value={saleActive}>
      <div className="lp">
        <a className="skip" href="#buy">
          Skip to the bundle picker
        </a>
        <Announcement maxSavePercent={maxSavePercent} />
        <Header hasReviews={reviews.length > 0} />
        <main id="main-content">
          <section className="wrap grid hero" id="buy" aria-labelledby="pname">
            <HeroGallery images={product.images.nodes} shade={shadeModel} title={product.title} showShadeFirst={Boolean(linkedShade)} />
            <BuyBox
              title={product.title}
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
              pending={pending}
            />
          </section>
          <Bento images={withDefaults(metafieldImages(product.lpBentoImages), LP_DEFAULT_IMAGES.bento)} />
          <BeforeAfter
            before={metafieldImage(product.lpBeforeImage?.reference) ?? LP_DEFAULT_IMAGES.before}
            after={metafieldImage(product.lpAfterImage?.reference) ?? LP_DEFAULT_IMAGES.after}
          />
          <Compression image={metafieldImage(product.lpCompressionImage?.reference) ?? LP_DEFAULT_IMAGES.compression} />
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
        <StickyBar label={fromPrice ? `From ${fromPrice} each` : product.title} watchId="atc" />
      </div>
    </SaleContext.Provider>
  );
}
