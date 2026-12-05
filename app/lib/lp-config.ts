/**
 * Landing-page settings that are not Shopify data.
 * Prices, compare-at prices, variants and images always come from Shopify.
 */

/** Brand details used across the page, footer, policies and contact page. Rebrand here. */
export const BRAND = {
  name: "Sculptbody",
  email: "support@sculptbody.com",
  hours: "Monday to Friday, 9 AM to 5 PM EST",
  /** Short line under the logo in the home page footer. */
  tagline: "Seamless shapewear with the bra built in.",
  /** The home page of this storefront (sculptbody.shop). "Home" links and logos go here. */
  homeUrl: "/",
  /** "Track my order" link. Points to the contact page until there is a real tracking page. */
  trackOrderUrl: "/contact",
  /**
   * Cocoa wordmark on the Shopify CDN, 1200 × 98 px, used in the header, menu and
   * footer. Rendered by <BrandLogo>, which asks the CDN for a small copy.
   */
  logo: {
    src: "https://cdn.shopify.com/s/files/1/0810/8182/7506/files/sculptbody-wordmark-cocoa-1200w.png?v=1796393417",
    width: 1200,
    height: 98,
  },
  favicon: "https://cdn.shopify.com/s/files/1/0810/8182/7506/files/sculptbody-favicon.svg?v=1796362025",
} as const;

/**
 * Product shown on the landing page and home page. The landing page URL is
 * /products/<handle> (the old /lp/<handle> address redirects there), and the page
 * looks the product up by that handle, so the product's URL handle in Shopify must
 * be exactly this.
 */
export const LP_PRODUCT_HANDLE = "sculptbodysuit";

/**
 * While true, the homepage (/) redirects to the landing page. False now that the
 * store has its own home page (app/routes/home.tsx).
 */
export const HOME_IS_LANDING_PAGE: boolean = false;

/** The landing page path, e.g. "/products/sculptbodysuit". */
export const LP_PATH = `/products/${LP_PRODUCT_HANDLE}`;

/** Temporary (302) redirect to the landing page, keeping ad parameters (utm_*, fbclid, gclid). */
export function redirectToLandingPage(request: Request) {
  const { search } = new URL(request.url);
  return new Response(null, {
    status: 302,
    headers: { Location: `${LP_PATH}${search}` },
  });
}

/**
 * Sale end. Sculptbody has no sale running, so this date is in the past and the
 * page shows no sale wording, badges or timers. For a sale, set its end time (with
 * timezone) and name here; everything sale-related ends by itself at SALE_END.
 * Prices still come from Shopify, so change compare-at prices and automatic
 * discounts in admin at the same time.
 */
export const SALE_END = Date.parse("2026-01-01T00:00:00-05:00");
export const SALE_NAME = "Sale";

/**
 * Metaobject type of the customer reviews (Settings → Metafields and metaobjects →
 * Reviews, "Type: reviews"). Fields read: name, rating, review, photo, verified,
 * and optional title and date. Entries must be Active, with Storefronts access on.
 */
export const REVIEW_METAOBJECT_TYPE = "reviews";

/**
 * Total review count shown in the rating lines ("Rated 4.8 from N Reviews").
 * The page shows whichever is larger: this number or the Active review entries.
 * null = count only the Active Sculptbody review entries in Shopify. Set it to
 * Sculptbody's own real review total once there is one; never an invented number.
 */
export const REVIEW_COUNT_TOTAL: number | null = null;

/**
 * PRE-LAUNCH TEST ONLY. While set, every rating line on the home and landing pages
 * shows this placeholder instead of the real rating from the review entries.
 * Set it to null before the store takes orders (when the review app is connected):
 * a made-up review count must never be shown to paying shoppers.
 */
export const TEST_RATING: { average: number; count: number } | null = { average: 4.8, count: 2371 };

/** Delivery time confirmed by the merchant: 5 to 8 days after the order. */
export const DELIVERY_DAYS = { min: 5, max: 8 } as const;
/** The same range as text, e.g. "5–8 days". */
export const DELIVERY_RANGE = `${DELIVERY_DAYS.min}–${DELIVERY_DAYS.max} days`;

export type BundleTier = {
  quantity: number;
  /** "2 bodysuits" */
  name: string;
  /** Cocoa tag next to the name, e.g. "Most popular". */
  tag?: string;
  /**
   * Money off each bodysuit, in the store currency. DISPLAY ONLY: Shopify charges it
   * through the store's automatic discounts (Discounts), which take a fixed amount
   * off the whole order:
   *   • "Mid-Thigh Bodysuit Buy 2": $5.00 off the order of 2 → $2.50 off each
   *   • "Mid-Thigh Bodysuit Buy 3": $10.00 off the order of 3 → $10 / 3 off each
   * Test carts on 2026-12-04 ($35.00 each): 1 = $35.00, 2 = $65.00, 3 = $95.00.
   * Change a discount in Shopify, change it here too.
   */
  discountPerUnit: number;
};

export const BUNDLE_TIERS: BundleTier[] = [
  { quantity: 1, name: "1 bodysuit", discountPerUnit: 0 },
  { quantity: 2, name: "2 bodysuits", tag: "Most Popular", discountPerUnit: 5 / 2 },
  { quantity: 3, name: "3 bodysuits", tag: "Best Value", discountPerUnit: 10 / 3 },
];

/** Tier selected when the page loads. */
export const DEFAULT_BUNDLE_QUANTITY = 2;

/**
 * Shade look, matched to the product's Color option values by name (lower case, as
 * in Shopify: "cocoa", "carbon black", "blush pink"). `label` is how the page writes
 * the name; checkout still uses Shopify's own value. Swatch colours set on the option
 * in Shopify win over `hex`. `stage` tints the gallery background.
 */
export type ShadeStyle = { label?: string; hex: string; stage: string; description: string };

export const SHADE_STYLES: Record<string, ShadeStyle> = {
  cocoa: {
    label: "Cocoa",
    hex: "#5B3B31",
    stage: "#F7F7F7",
    description: "Made for deeper skin tones, and for wearing under brown, black and dark prints.",
  },
  "carbon black": {
    label: "Carbon Black",
    hex: "#1B1B1B",
    stage: "#F7F7F7",
    description: "The easy pick under black and dark clothes, whatever your skin tone.",
  },
  "blush pink": {
    label: "Blush Pink",
    hex: "#E3C29E",
    stage: "#F7F7F7",
    description: "Made for lighter skin tones, and the one to wear under white and pastels.",
  },
};

export const DEFAULT_SHADE_STYLE: ShadeStyle = { hex: "#D9C7B8", stage: "#F7F7F7", description: "" };

/**
 * Body measurements in inches and weight in lbs, from the supplier chart
 * ("Choose The Right Size"). These are body measurements, not garment sizes.
 * `orderAs` is the product's Shopify size option that covers the row (it must
 * match the size option exactly); null when no variant exists for it yet.
 */
export type SizeRow = {
  size: string;
  us: string;
  bust: [number, number];
  waist: [number, number];
  hip: [number, number];
  weight: [number, number];
  orderAs: string | null;
};

export const SIZE_CHART: SizeRow[] = [
  { size: "XS", us: "0", bust: [32, 34], waist: [25, 27], hip: [35, 37], weight: [105, 121], orderAs: "XS" },
  { size: "S", us: "2–4", bust: [35, 37], waist: [28, 30], hip: [38, 40], weight: [122, 143], orderAs: "S" },
  { size: "M", us: "6–8", bust: [38, 40], waist: [31, 33], hip: [41, 43], weight: [144, 170], orderAs: "M" },
  { size: "L", us: "10–12", bust: [41, 43], waist: [34, 36], hip: [44, 46], weight: [171, 199], orderAs: "L" },
  { size: "XL", us: "14–16", bust: [44, 46], waist: [37, 39], hip: [47, 49], weight: [194, 242], orderAs: "XL" },
  { size: "2XL", us: "18–20", bust: [47, 49], waist: [40, 42], hip: [50, 52], weight: [243, 286], orderAs: "2XL" },
  { size: "3XL", us: "22–24", bust: [50, 52], waist: [43, 45], hip: [53, 55], weight: [287, 330], orderAs: "3XL" },
];

/** Checkout line note showing the chart size picked when the variant covers two ("Size: XL" on "XL/XXL"). */
export const SIZE_ATTRIBUTE = "Size";

/** Fitting advice printed under the chart. */
export const SIZE_ADVICE = [
  "This size chart shows your body measurements, not the shapewear dimensions.",
  "If you prefer extra comfort for everyday wear, we recommend selecting one size up.",
];

/** Chart sizes that can be ordered (have a matching variant), and those that can't yet. */
export const ORDERABLE_SIZES = SIZE_CHART.filter((row) => row.orderAs);
export const UNAVAILABLE_SIZES = SIZE_CHART.filter((row) => !row.orderAs);

/** "M–3XL" style range of the orderable chart sizes. */
export function orderableSizeRange() {
  const first = ORDERABLE_SIZES[0]?.size;
  const last = ORDERABLE_SIZES[ORDERABLE_SIZES.length - 1]?.size;
  return first && last && first !== last ? `${first} to ${last}` : first ?? "";
}

/** Inches → whole centimetres; lbs → whole kilograms. */
export const toCm = (inches: number) => Math.round(inches * 2.54);
export const toKg = (lbs: number) => Math.round(lbs * 0.4536);

/**
 * Home page photos already on the Shopify CDN, in page order. Each slot uses the
 * matching custom.home_* product metafield when it is set, otherwise these.
 */
const CDN = "https://cdn.shopify.com/s/files/1/0967/0993/5399/files";
/** Files uploaded to this store (Shopify admin → Content → Files). */
const STORE_CDN = "https://cdn.shopify.com/s/files/1/0810/8182/7506/files";
export const HOME_DEFAULT_IMAGES = {
  hero: {
    url: `${STORE_CDN}/1_85d32f5e-ce30-4d85-ad9d-6eccc36c8cf2.webp?v=1796394867`,
    altText: "Three women in the Mid-Thigh Bodysuit in Cocoa, Blush Pink and Carbon Black",
    width: 1122,
    height: 1402,
  },
  benefits: [
    {
      url: `${STORE_CDN}/2_d6bd13d3-b55f-4f17-861e-6af8babc9d8a.webp?v=1796394867`,
      altText: "Close-up of the built-in cups and wide straps in Cocoa",
      width: 1122,
      height: 1402,
    },
    {
      url: `${STORE_CDN}/3_c4fa18b5-a59a-487f-be5e-13401ea7f9d6.webp?v=1796394867`,
      altText: "Side view of the Cocoa bodysuit smoothing waist, hips and thighs",
      width: 1122,
      height: 1402,
    },
    {
      url: `${STORE_CDN}/4_1bfae9e1-dd4f-403f-9844-856e32d4f7e6.webp?v=1796394867`,
      altText: "Woman in a fitted black midi dress with a smooth line from bust to thigh",
      width: 1122,
      height: 1402,
    },
  ],
  looks: [
    {
      url: `${STORE_CDN}/5.webp?v=1796394867`,
      altText: "Linen dress lifted to show the Cocoa bodysuit's mid-thigh legs",
      width: 1122,
      height: 1402,
    },
    {
      url: `${STORE_CDN}/6.webp?v=1796394867`,
      altText: "Woman in jeans and a tucked white tee, smooth over the hips",
      width: 1122,
      height: 1402,
    },
    {
      url: `${STORE_CDN}/7.webp?v=1796394867`,
      altText: "Back view of a champagne satin slip dress with no lines showing",
      width: 1122,
      height: 1402,
    },
    {
      url: `${STORE_CDN}/8.webp?v=1796394867`,
      altText: "Woman in a white blouse and fitted brown pencil skirt",
      width: 1122,
      height: 1402,
    },
  ],
  /** Shown in the closing band until custom.home_closing_image is set. */
  closing: {
    url: `${CDN}/Chocolate_Brown_Seamless_Bodysuit_Portrait.webp?v=1796035726`,
    altText: "Woman wearing the Cocoa Mid-Thigh Bodysuit",
    width: 1254,
    height: 1254,
  },
} as const;

/**
 * Landing page photos already on the Shopify CDN, in page order. Each slot uses the
 * matching custom.lp_* product metafield when it is set (slot by slot), otherwise these.
 */
export const LP_DEFAULT_IMAGES = {
  bento: [
    {
      url: `${STORE_CDN}/1_9480e15f-f71d-488b-a101-d9d6bb8b98b1.webp?v=1796393992`,
      altText: "Side view of a woman in the Cocoa Mid-Thigh Bodysuit, smooth from waist to thigh",
      width: 1254,
      height: 1254,
    },
    {
      url: `${STORE_CDN}/2_0790b90f-bf33-43af-a4bc-df3d7ab04eab.webp?v=1796393992`,
      altText: "Close-up of the built-in cups and wide straps in Cocoa",
      width: 1254,
      height: 1254,
    },
    {
      url: `${STORE_CDN}/3_db296fd8-f0b9-43c0-ab4d-ce7bd4641b04.webp?v=1796393992`,
      altText: "Back view of the Cocoa Mid-Thigh Bodysuit with its mid-thigh legs",
      width: 1254,
      height: 1254,
    },
    {
      url: `${STORE_CDN}/4_b81a368b-6b71-4b81-83bd-3613d6681f20.webp?v=1796393992`,
      altText: "Linen dress lifted to show the Cocoa bodysuit's smooth mid-thigh leg",
      width: 1254,
      height: 1254,
    },
  ],
  compression: {
    url: `${STORE_CDN}/Cocoa_Brown_Seamless_Shapewear_Bodysuit.webp?v=1796394339`,
    altText: "The Cocoa Mid-Thigh Bodysuit, seamless shapewear with a built-in bra",
    width: 1254,
    height: 1254,
  },
  before: {
    url: `${CDN}/Wrinkled_Black_Dress_Studio_Portrait.webp?v=1796035726`,
    altText: "Fitted dress worn without shapewear",
    width: 1254,
    height: 1254,
  },
  after: {
    url: `${CDN}/Chocolate_Brown_Seamless_Bodysuit_Portrait.webp?v=1796035726`,
    altText: "The same look worn with the Mid-Thigh Bodysuit underneath",
    width: 1254,
    height: 1254,
  },
} as const;
