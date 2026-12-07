import "~/styles/home-styles";

import { gql } from "@shopify/hydrogen";
import { useMemo } from "react";

import {
  Benefits,
  BundleBand,
  Closing,
  FitSection,
  HomeAnnouncement,
  HomeFaq,
  HomeFooter,
  HomeHeader,
  HomeHero,
  Looks,
  Promises,
  ReviewsSummary,
  ShopByShade,
} from "~/components/home/HomeSections";
import { SaleContext } from "~/components/lp/Countdown";
import { type LpVariant, buildProductModel, bundleOffers, formatMoney } from "~/components/lp/product";
import { reviewSummary } from "~/components/lp/Reviews";
import { bundlePricesForPage } from "~/lib/bundle-prices.server";
import { storefrontClientContext } from "~/lib/context";
import {
  BRAND,
  BUNDLE_TIERS,
  HOME_DEFAULT_IMAGES,
  HOME_IS_LANDING_PAGE,
  LP_PRODUCT_HANDLE,
  REVIEW_METAOBJECT_TYPE,
  SALE_END,
  redirectToLandingPage,
} from "~/lib/lp-config";
import { type ReviewNode, metafieldImage, metafieldImages, parseReviews, withDefaults } from "~/lib/shopify-data";
import { fontPreloads } from "~/styles/font-preloads";

import { jsonLd, organizationLd, seoTags } from "~/lib/seo";

import type { Route } from "./+types/home";

/**
 * Home page (sculptbody.shop/). Prices, shades and product photos come from the Sculpt
 * Bodysuit in Shopify; section photos from its `custom.home_*` metafields; the
 * rating and customer photos from the "reviews" metaobjects. Every "Shop" link
 * goes to the landing page, which is where people buy.
 */
const HOME_QUERY = gql(`
  query HomePage($handle: String!, $reviewType: String!) {
    product(handle: $handle) {
      id
      title
      options {
        name
        optionValues {
          name
          swatch {
            color
          }
        }
      }
      images(first: 1) {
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
      # Home page photos, uploaded on the product in Shopify admin (Metafields).
      # An empty slot shows its image prompt.
      homeHeroImage: metafield(namespace: "custom", key: "home_hero_image") {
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
      homeBenefitImages: metafield(namespace: "custom", key: "home_benefit_images") {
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
        references(first: 3) {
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
      homeLookImages: metafield(namespace: "custom", key: "home_look_images") {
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
      homeClosingImage: metafield(namespace: "custom", key: "home_closing_image") {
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

export function meta({ data }: Route.MetaArgs) {
  const image = data?.product
    ? (metafieldImage(data.product.homeHeroImage?.reference) ?? HOME_DEFAULT_IMAGES.hero)
    : HOME_DEFAULT_IMAGES.hero;
  return [
    ...seoTags({
      title: BRAND.name,
      description:
        "Seamless shapewear bodysuit with a built-in bra, light tummy and waist control and mid-thigh legs that stop chafing. In Cocoa, Black and Nude, sizes XS to 3XL. Delivered in 5–8 days, with a 30-day Fit Guarantee.",
      path: "/",
      image,
    }),
    jsonLd(organizationLd()),
  ];
}

export async function loader({ context, request }: Route.LoaderArgs) {
  if (HOME_IS_LANDING_PAGE) throw redirectToLandingPage(request);

  const storefrontClient = context.get(storefrontClientContext);
  const { data, errors } = await storefrontClient.graphql(HOME_QUERY, {
    variables: { handle: LP_PRODUCT_HANDLE, reviewType: REVIEW_METAOBJECT_TYPE },
  });
  if (errors?.length) {
    console.error(`Home page query failed: ${errors.map((error) => error.message).join("\n")}`);
  }
  if (!data?.product) throw new Response("Not Found", { status: 404 });

  return {
    product: data.product,
    reviews: parseReviews((data.reviews?.nodes ?? []) as ReviewNode[]),
    bundlePrices: await bundlePricesForPage(context, data.product.variants.nodes),
    saleActive: Date.now() < SALE_END,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { product, reviews, saleActive, bundlePrices } = loaderData;
  const variants = product.variants.nodes as LpVariant[];
  const model = useMemo(() => buildProductModel(product.options, variants), [product.options, variants]);
  const baseVariant = variants.find((variant) => variant.availableForSale) ?? variants[0];
  const offers = useMemo(() => (baseVariant ? bundleOffers(BUNDLE_TIERS, baseVariant, bundlePrices) : []), [baseVariant, bundlePrices]);
  const maxSavePercent = offers.reduce<number | null>(
    (best, offer) => (offer.savePercent && offer.savePercent > (best ?? 0) ? offer.savePercent : best),
    null,
  );
  const best = offers[offers.length - 1];
  const single = offers[0];
  const rating = reviewSummary(reviews);

  return (
    <SaleContext.Provider value={saleActive}>
      <div className="home">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <HomeAnnouncement maxSavePercent={maxSavePercent} />
        <HomeHeader hasReviews={Boolean(rating)} />
        <main id="main">
          <HomeHero
            rating={rating}
            image={metafieldImage(product.homeHeroImage?.reference) ?? HOME_DEFAULT_IMAGES.hero}
          />
          <Promises />
          <ShopByShade shades={model.shades} price={single ? formatMoney(single.each, single.currencyCode) : null} />
          <BundleBand offers={offers} />
          <Benefits images={withDefaults(metafieldImages(product.homeBenefitImages), HOME_DEFAULT_IMAGES.benefits)} />
          <Looks images={withDefaults(metafieldImages(product.homeLookImages), HOME_DEFAULT_IMAGES.looks)} />
          <FitSection />
          <ReviewsSummary rating={rating} reviews={reviews} />
          <HomeFaq />
          <Closing best={best} image={metafieldImage(product.homeClosingImage?.reference) ?? HOME_DEFAULT_IMAGES.closing} />
        </main>
        <HomeFooter hasReviews={Boolean(rating)} />
      </div>
    </SaleContext.Provider>
  );
}
