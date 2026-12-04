import { type BundleTier, DEFAULT_SHADE_STYLE, SHADE_STYLES, SIZE_CHART } from "~/lib/lp-config";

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
  /** The name as the page shows it ("Carbon Black" for "carbon black"). */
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

/** The display name of a shade value ("carbon black" → "Carbon Black"). */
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
  /** Regular price per bodysuit (compare-at, else the variant price). */
  regular: number;
  total: number;
  regularTotal: number;
  /** Whole-percent saving against the regular price; null when there is none. */
  savePercent: number | null;
  currencyCode: string;
};

/** Per-tier prices from the variant's Storefront API price and compare-at price. */
export function bundleOffers(tiers: BundleTier[], variant: LpVariant): BundleOffer[] {
  const price = Number.parseFloat(variant.price.amount);
  const compareAt = variant.compareAtPrice ? Number.parseFloat(variant.compareAtPrice.amount) : null;
  const regular = compareAt && compareAt > price ? compareAt : price;
  return tiers.map((tier) => {
    const each = Math.max(0, price - tier.discountPerUnit);
    const saving = regular - each;
    return {
      ...tier,
      each,
      regular,
      // Rounded to cents, as Shopify charges it ($10 off 3 is $3.33 + $3.33 + $3.34).
      total: Math.round(each * tier.quantity * 100) / 100,
      regularTotal: regular * tier.quantity,
      savePercent: saving > 0.004 ? Math.round((saving / regular) * 100) : null,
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
