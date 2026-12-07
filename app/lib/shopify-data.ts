/** Shared helpers for reading Storefront API metafields and review metaobjects. */
import type { LpImage } from "~/components/lp/product";
import type { Review } from "~/components/lp/Reviews";

export type MetafieldFile = { __typename?: string; image?: LpImage | null } | null | undefined;

export function metafieldImage(file: MetafieldFile): LpImage | null {
  return file && "image" in file && file.image ? file.image : null;
}

/** Images of a file metafield, whether its definition is "List of files" or "One file". */
export function metafieldImages(
  field: { reference?: MetafieldFile; references?: { nodes: MetafieldFile[] } | null } | null | undefined,
): LpImage[] {
  const files = field?.references ? field.references.nodes : field?.reference ? [field.reference] : [];
  return files.map(metafieldImage).filter((image): image is LpImage => Boolean(image));
}

/** Uploaded metafield photos win slot by slot; empty slots fall back to the defaults. */
export function withDefaults(uploaded: LpImage[], defaults: readonly LpImage[]): LpImage[] {
  const length = Math.max(uploaded.length, defaults.length);
  return Array.from({ length }, (_, index) => uploaded[index] ?? defaults[index]).filter(Boolean);
}

export type ReviewNode = {
  id: string;
  updatedAt: string;
  fields: Array<{
    key: string;
    value?: string | null;
    reference?: MetafieldFile | { handle?: string; fields?: Array<{ key: string; value?: string | null }> } | null;
  }>;
};

/**
 * Review metaobject fields: name, rating (integer or Shopify "Rating" type), review
 * (or body), and optional title, location, date, photo and verified. Entries missing
 * a name, text or a 1–5 rating are skipped. Newest first by `date`, then by last edit.
 */
/** Display name of a referenced metaobject (e.g. a Size entry): its label/name field, else its handle. */
function referenceLabel(reference: unknown): string | null {
  if (!reference || typeof reference !== "object") return null;
  const ref = reference as { handle?: string; fields?: Array<{ key: string; value?: string | null }> };
  const named = ref.fields?.find((f) => ["label", "name", "title", "value", "size"].includes(f.key) && f.value?.trim());
  if (named?.value) return named.value.trim();
  return ref.handle ? ref.handle.replace(/-/g, " ").toUpperCase() : null;
}

/** A text value, unless it is a bare Shopify ID (an unresolved reference). */
const plainText = (value: string | null) => (value && !value.startsWith("gid://") ? value : null);

export function parseReviews(nodes: ReviewNode[]): Review[] {
  const reviews: Array<Review & { sortKey: string }> = [];
  for (const node of nodes) {
    const field = (key: string) => node.fields.find((candidate) => candidate.key === key);
    const text = (key: string) => field(key)?.value?.trim() || null;
    let ratingValue = text("rating");
    if (ratingValue?.startsWith("{")) {
      try {
        ratingValue = String((JSON.parse(ratingValue) as { value?: unknown }).value ?? "");
      } catch {
        ratingValue = null;
      }
    }
    const rating = Number(ratingValue);
    // 1–5 scale fields: a plain number, or a rating field's {"value": "3", …} JSON.
    const scale = (key: string) => {
      let raw = text(key);
      if (raw?.startsWith("{")) {
        try {
          raw = String((JSON.parse(raw) as { value?: unknown }).value ?? "");
        } catch {
          raw = null;
        }
      }
      const value = Number(raw);
      return raw && Number.isFinite(value) && value >= 1 && value <= 5 ? value : null;
    };
    const name = text("name");
    const body = text("review") ?? text("body");
    if (!name || !body || !Number.isFinite(rating) || rating < 1 || rating > 5) continue;
    reviews.push({
      id: node.id,
      name,
      rating: Math.round(rating * 10) / 10,
      title: text("title"),
      body,
      location: text("location"),
      date: text("date"),
      photo: metafieldImage(field("photo")?.reference as MetafieldFile),
      verified: text("verified") === "true",
      sizeFit: scale("size_fit"),
      compression: scale("compression"),
      age: text("age"),
      sizePurchased: referenceLabel(field("size_purchased")?.reference) ?? plainText(text("size_purchased")),
      sortKey: text("date") ? `1|${text("date")}` : `0|${node.updatedAt}`,
    });
  }
  // Latest first by the Date field; reviews without a date go last, newest edit first.
  return reviews
    .sort((a, b) => b.sortKey.localeCompare(a.sortKey))
    .map(({ sortKey: _sortKey, ...review }) => review);
}
