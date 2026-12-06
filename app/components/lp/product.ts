import { type BundleTier, DEFAULT_SHADE_STYLE, SHADE_STYLES, SIZE_ATTRIBUTE, SIZE_CHART } from "~/lib/lp-config";

export type Money = { amount: string; currencyCode: string };

export type LpImage = {
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};

export type LpVariant = {
  id: string;
  title: string;
  sku?: string | null;
  availableForSale: boolean;
  price: Money;
  compareAtPrice?: Money | null;
  selectedOptions: Array<{ name: string; value: string }>;
  image?: LpImage | null;
};

export type LpOption = {
  name: string;
  optionValues: Array<{ name: string; swatch?: { color?: string | null } | null }>;
};

export type Shade = {
  /** Shopify's option value, used to find variants. */
  name: string;
  /** The name as the page shows it ("Cocoa" for "cocoa"). */
  label: string;
  hex: string;
  stage: string;
  description: string;
  /** The first variant image in this shade (gallery jump target and shade finder photo). */
  image: LpImage | null;
};

/** The product's shade × size grid, read from its Shopify options and variants. */
export type ProductModel = {
  shadeOption: string | null;
  sizeOption: string | null;
  shades: Shade[];
  sizes: string[];
  variants: LpVariant[];
};

const SHADE_OPTION = /^(colou?r|shade)s?$/i;
const SIZE_OPTION = /^sizes?$/i;

const titleCase = (text: string) => text.trim().replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());

/** The display name of a shade value ("cocoa" → "Cocoa"). */
export function shadeLabel(model: ProductModel, name: string | null) {
  return model.shades.find((shade) => shade.name === name)?.label ?? name ?? "";
}

export function buildProductModel(options: LpOption[], variants: LpVariant[]): ProductModel {
  const shadeOption = options.find((option) => SHADE_OPTION.test(option.name.trim()))?.name ?? null;
  const sizeOption = options.find((option) => SIZE_OPTION.test(option.name.trim()))?.name ?? null;
  const optionValue = (variant: LpVariant, name: string | null) =>
    name ? variant.selectedOptions.find((option) => option.name === name)?.value ?? null : null;

  const shades: Shade[] = (options.find((option) => option.name === shadeOption)?.optionValues ?? []).map((value) => {
    const style = SHADE_STYLES[value.name.trim().toLowerCase()] ?? DEFAULT_SHADE_STYLE;
    const image =
      variants.find((variant) => optionValue(variant, shadeOption) === value.name && variant.image)?.image ?? null;
    return {
      name: value.name,
      label: style.label ?? titleCase(value.name),
      hex: value.swatch?.color || style.hex,
      stage: style.stage,
      description: style.description,
      image,
    };
  });
  const sizes = (options.find((option) => option.name === sizeOption)?.optionValues ?? []).map((value) => value.name);
  return { shadeOption, sizeOption, shades, sizes, variants };
}

/** The variant for a shade and size (either may be null when the product has no such option). */
export function findVariant(model: ProductModel, shade: string | null, size: string | null): LpVariant | undefined {
  return model.variants.find((variant) =>
    variant.selectedOptions.every((option) => {
      if (option.name === model.shadeOption) return option.value === shade;
      if (option.name === model.sizeOption) return option.value === size;
      return true;
    }),
  );
}

export type BundleOffer = BundleTier & {
  /** Price per bodysuit after the bundle discount. */
  each: number;
  /** What one bodysuit costs on its own at checkout ($35). Savings are measured only against this. */
  single: number;
  total: number;
  /** The same number of bodysuits bought one at a time (single × quantity). */
  singleTotal: number;
  /** Money saved against buying singly (2 for $60 vs 2 × $35 → $10); null when there is none. */
  saving: number | null;
  /** Whole-percent saving against the single price; null when there is none. */
  savePercent: number | null;
  currencyCode: string;
};

/**
 * Per-tier prices. `shopifyPrices` holds what Shopify charges for each bundle size
 * after its automatic discounts (from a test cart on the server). A size missing
 * from it is shown at the full price, so the page never claims a discount Shopify
 * hasn't confirmed. The variant's compare-at price is deliberately ignored: checkout
 * shows savings against the single price, so the page does too.
 */
export function bundleOffers(
  tiers: BundleTier[],
  variant: LpVariant,
  shopifyPrices: ReadonlyArray<{ quantity: number; total: number }>,
): BundleOffer[] {
  const price = Number.parseFloat(variant.price.amount);
  const single = shopifyPrices.find((entry) => entry.quantity === 1)?.total ?? price;
  return tiers.map((tier) => {
    const total = shopifyPrices.find((entry) => entry.quantity === tier.quantity)?.total ?? single * tier.quantity;
    const singleTotal = Math.round(single * tier.quantity * 100) / 100;
    const saved = Math.round((singleTotal - total) * 100) / 100;
    return {
      ...tier,
      each: total / tier.quantity,
      single,
      total,
      singleTotal,
      saving: saved > 0.004 ? saved : null,
      savePercent: saved > 0.004 ? Math.round((saved / singleTotal) * 100) : null,
      currencyCode: variant.price.currencyCode,
    };
  });
}

/** "$34.95" — always two decimals, as in the design. */
export function formatMoney(amount: number, currencyCode: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Same image file regardless of CDN size parameters. */
export function sameImage(a: string, b: string) {
  return a.split("?")[0] === b.split("?")[0];
}

/**
 * A size the shopper picks: a size-chart size (XS–3XL) and the product's size
 * option value that ships for it (M and L → "M/L"). `variantSize` is null when
 * no variant covers that chart size. If the chart doesn't match the product's
 * sizes, the product's own sizes are offered instead.
 */
export type SizeChoice = { label: string; variantSize: string | null };

export function sizeChoices(model: ProductModel): SizeChoice[] {
  const fromChart = SIZE_CHART.map((row) => ({
    label: row.size,
    variantSize: row.orderAs && model.sizes.includes(row.orderAs) ? row.orderAs : null,
  }));
  if (fromChart.some((choice) => choice.variantSize)) return fromChart;
  return model.sizes.map((size) => ({ label: size, variantSize: size }));
}

/** The variant size value for a picked chart size ("L" → "M/L"). */
export function variantSizeFor(choices: SizeChoice[], label: string): string | null {
  return choices.find((choice) => choice.label === label)?.variantSize ?? null;
}

/** One bodysuit in the bundle: the shade and chart size the shopper picked ("" = no size yet). */
export type BundlePick = { shade: string | null; size: string };

/** A checkout line in Storefront API `CartLineInput` shape. */
export type CheckoutLine = {
  merchandiseId: string;
  quantity: number;
  attributes: Array<{ key: string; value: string }>;
};

/** Index of the first bodysuit with no size yet, or -1 when every one has a size (or the product has no sizes). */
export function firstMissingSize(model: ProductModel, picks: BundlePick[]): number {
  if (!model.sizes.length) return -1;
  return picks.findIndex((pick) => !pick.size);
}

/**
 * Checkout lines for the bodysuits in the bundle, each with exactly the shade and
 * size the shopper picked. One line per variant and picked size, so "XL" and "2XL"
 * (if both shipped as one combined variant) each show the chosen size at checkout.
 */
export function buildCheckoutLines(
  model: ProductModel,
  choices: SizeChoice[],
  picks: BundlePick[],
):
  | { ok: true; lines: CheckoutLine[] }
  | { ok: false; index: number; reason: "missing-size" | "unavailable" } {
  const missing = firstMissingSize(model, picks);
  if (missing > -1) return { ok: false, index: missing, reason: "missing-size" };
  const lines = new Map<string, CheckoutLine>();
  for (const [index, pick] of picks.entries()) {
    const variantSize = variantSizeFor(choices, pick.size);
    const variant = model.variants.length === 1 ? model.variants[0] : findVariant(model, pick.shade, variantSize);
    if (!variant || !variant.availableForSale) return { ok: false, index, reason: "unavailable" };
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
  return { ok: true, lines: [...lines.values()] };
}
