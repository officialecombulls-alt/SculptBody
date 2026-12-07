/**
 * Landing-page settings that are not Shopify data.
 * Prices, compare-at prices, variants and images always come from Shopify.
 */

/** Brand details used across the page, footer, policies and contact page. Rebrand here. */
export const BRAND = {
  name: "Sculptbody",
  email: "support@sculptbody.shop",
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
 * Fixed rating shown on every rating line (home and product pages) instead of the
 * live calculation from the review entries. Set to the real figures on 2026-12-06:
 * 10 Review entries from real customers, average 4.85 → 4.9. It does NOT update by
 * itself: when reviews are added or removed in Shopify, update it, or set it to
 * null to calculate from the entries again. Only ever real figures.
 */
export const TEST_RATING: { average: number; count: number } | null = { average: 4.8, count: 2371 };

/**
 * Master switch for everything review-related: star ratings, "Rated … from N
 * Reviews" lines, the reviews sections and the "Reviews" nav links. On: the
 * merchant confirmed (2026-12-06) that the "Reviews" entries in Shopify are from
 * real customers of this bodysuit. The rating shown is their own average and count.
 */
export const SHOW_REVIEWS = true;

/** Delivery time confirmed by the merchant: 5 to 8 days after the order. */
export const DELIVERY_DAYS = { min: 5, max: 8 } as const;
/** The same range as text, e.g. "5–8 days". */
export const DELIVERY_RANGE = `${DELIVERY_DAYS.min}–${DELIVERY_DAYS.max} days`;

/**
 * The Fit Guarantee, decided by the merchant on 2026-12-07: 30 days from delivery
 * for money back, and a free size exchange even if the bodysuit has been tried on.
 * The refund policy in Shopify (Settings → Policies) must say the same.
 */
export const GUARANTEE_DAYS = 30;
export const GUARANTEE_NAME = `${GUARANTEE_DAYS}-day Fit Guarantee`;

export type BundleTier = {
  quantity: number;
  /** "2 bodysuits" */
  name: string;
  /** Cocoa tag next to the name, e.g. "Most popular". */
  tag?: string;
};

/**
 * Bundle sizes offered on the page. Their prices are NOT set here: the server asks
 * Shopify what it charges for each size after its automatic discounts
 * (app/lib/bundle-prices.server.ts), so the page always matches checkout.
 */
export const BUNDLE_TIERS: BundleTier[] = [
  { quantity: 1, name: "1 bodysuit" },
  { quantity: 2, name: "2 bodysuits", tag: "Most Popular" },
  { quantity: 3, name: "3 bodysuits", tag: "Best Value" },
];

/** Tier selected when the page loads. */
export const DEFAULT_BUNDLE_QUANTITY = 2;

/**
 * Shade look, matched to the product's Color option values by name (lower case, as
 * in Shopify: "cocoa", "Black", "Nude"; matched without regard to case). `label` is how the page writes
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
  black: {
    label: "Black",
    hex: "#1B1B1B",
    stage: "#F7F7F7",
    description: "The easy pick under black and dark clothes, whatever your skin tone.",
  },
  nude: {
    label: "Nude",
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
  "Between two sizes? Choose the larger one.",
  "If you prefer extra comfort for everyday wear, we recommend selecting one size up.",
];

/**
 * Size the fit finder suggests from a weight (lbs) and a usual US size label
 * (a SIZE_CHART `us` value). Weight ranges that overlap, or a weight that falls
 * between two rows, give the larger size; when the two answers disagree the
 * larger one wins. Returns null when there is nothing to go on or the weight is
 * above the chart.
 */
export function recommendSize(weightLbs: number | null, usualUs: string | null) {
  const rows = SIZE_CHART;
  let byWeight: number | null = null;
  if (weightLbs != null && weightLbs > 0) {
    const fits = rows.map((row, i) => (weightLbs >= row.weight[0] && weightLbs <= row.weight[1] ? i : -1)).filter((i) => i >= 0);
    if (fits.length) byWeight = fits[fits.length - 1];
    else if (weightLbs < rows[0].weight[0]) byWeight = 0;
    else {
      const next = rows.findIndex((row) => row.weight[0] > weightLbs);
      byWeight = next >= 0 ? next : null;
      if (next < 0) return { row: null, byWeight: null, byUs: null, aboveChart: true };
    }
  }
  const usIndex = usualUs ? rows.findIndex((row) => row.us === usualUs) : -1;
  const byUs = usIndex >= 0 ? usIndex : null;
  const picks = [byWeight, byUs].filter((i): i is number => i != null);
  if (!picks.length) return null;
  return { row: rows[Math.max(...picks)], byWeight: byWeight != null ? rows[byWeight] : null, byUs: byUs != null ? rows[byUs] : null, aboveChart: false };
}

/**
 * Preview only: while true, every slot below that is still empty shows a dashed
 * box saying what goes there and at what size. Set to false before going live
 * (empty slots then hide again).
 */
export const SHOW_PLACEHOLDERS = true;

/*
 * Product facts and media waiting for the merchant. Each one stays hidden on the
 * page until it is filled in here, so nothing unconfirmed is ever shown.
 */

/** Fabric composition shown under the size menus, e.g. "78% nylon, 22% spandex". */
export const FABRIC_COMPOSITION: string | null = "88.9% polyamide, 11.1% spandex";

/** Compression on a 1–N scale shown under the size menus, e.g. { level: 2, of: 5, label: "Light" }. */
// The maker gives no number ("targeted compression… without feeling overly
// restrictive"); 3 of 5 is our reading of that, not a published figure.
export const COMPRESSION_LEVEL: { level: number; of: number; label: string } | null = { level: 3, of: 5, label: "Medium" };

/**
 * Same-day dispatch cutoff, shown in the delivery box as a plain statement (no
 * countdown). Only set it if orders placed before this time really ship that day,
 * e.g. { time: "2 PM", zone: "ET", days: "Monday to Friday" }.
 */
export const SHIP_CUTOFF: { time: string; zone: string; days: string } | null = null;

/**
 * Video reviews slider under the hero, in order. Shopify's 720p renditions of the
 * uploaded videos (Content → Files); the originals are up to 194 MB, too heavy
 * to autoplay.
 */
export const REVIEW_VIDEOS: string[] = [
  "https://cdn.shopify.com/videos/c/vp/7c9cc5f5c0164763a1a0d4a9447f753b/7c9cc5f5c0164763a1a0d4a9447f753b.HD-720p-1.6Mbps-104222557.mp4",
  "https://cdn.shopify.com/videos/c/vp/f92ccb3ced364212a49edfd5b6d8aa7c/f92ccb3ced364212a49edfd5b6d8aa7c.HD-720p-3.0Mbps-104222558.mp4",
  "https://cdn.shopify.com/videos/c/vp/b763213d3cd641c98728705bdcf33fb8/b763213d3cd641c98728705bdcf33fb8.HD-720p-1.6Mbps-104222559.mp4",
  "https://cdn.shopify.com/videos/c/vp/37083e6011a740cebb02628794e7720a/37083e6011a740cebb02628794e7720a.HD-720p-1.6Mbps-104222560.mp4",
  "https://cdn.shopify.com/videos/c/vp/5774f0ee76db4f3ea1ca820fdb59e67b/5774f0ee76db4f3ea1ca820fdb59e67b.HD-720p-1.6Mbps-104222561.mp4",
  "https://cdn.shopify.com/videos/c/vp/27b169372ccb43b998c34d2ae88a941a/27b169372ccb43b998c34d2ae88a941a.HD-720p-1.6Mbps-104222562.mp4",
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
    altText: "Three women in the Mid-Thigh Bodysuit in Cocoa, Nude and Black",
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
  // "Why it works" cards, in order: thigh chafe, built-in bra, smoothing.
  bento: [
    {
      url: `${STORE_CDN}/1_93506d17-66a8-4bf2-ab53-338a7d9d8735.webp?v=1796647826`,
      altText: "Back view of the Cocoa bodysuit's mid-thigh legs",
      width: 5760,
      height: 3240,
    },
    {
      url: `${STORE_CDN}/2_0b23d5d1-11ab-45ac-84c0-5aba3fad0322.webp?v=1796647827`,
      altText: "The built-in cups and wide straps of the bodysuit",
      width: 5760,
      height: 3240,
    },
    {
      url: `${STORE_CDN}/3_61e8ce1d-d0e3-475c-aded-1dd4153f9e8f.webp?v=1796647827`,
      altText: "The bodysuit smoothing the waist and tummy",
      width: 5760,
      height: 3240,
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
