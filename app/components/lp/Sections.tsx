import { useState } from "react";

import { shopifyImageUrl } from "~/lib/image";
import { BRAND, ORDERABLE_SIZES } from "~/lib/lp-config";
import { type LpCopy, useCopy } from "~/lib/lp-copy";

import { SizeTable } from "./SizeTable";
import { CountdownText, useDeliveryDate, useSaleActive } from "./Countdown";
import { type BundleOffer, type LpImage, type Shade, formatMoney } from "./product";

/** A Shopify image cropped from the center to the slot's ratio, with a CDN srcset. */
export function SlotImage({
  image,
  ratio,
  widths,
  sizes,
  className,
  eager = false,
}: {
  image: LpImage;
  ratio: number;
  widths: number[];
  sizes: string;
  className?: string;
  /** Above-the-fold images load at once with high priority. */
  eager?: boolean;
}) {
  const usable = image.width ? widths.filter((width) => width <= image.width!) : widths;
  const list = usable.length ? usable : widths.slice(0, 1);
  const url = (width: number) =>
    shopifyImageUrl(image.url, { width, height: Math.round(width / ratio), crop: "center" });
  const fallback = list[Math.min(1, list.length - 1)];
  return (
    <img
      src={url(fallback)}
      srcSet={list.map((width) => `${url(width)} ${width}w`).join(", ")}
      sizes={sizes}
      width={fallback}
      height={Math.round(fallback / ratio)}
      alt={image.altText ?? ""}
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}

const BENTO = [
  {
    className: "tile",
    ratio: 16 / 9,
    sizes: "(max-width: 600px) 80vw, (max-width: 960px) 50vw, 420px",
    prompt: "Model mid-stride in a short summer dress, hem lifted by movement to show the Nude legs ending flat at mid-thigh.",
    title: "No more thigh chafe",
    text: "The legs end right where thighs rub, so dresses work even on hot days.",
  },
  {
    className: "tile",
    ratio: 16 / 9,
    sizes: "(max-width: 600px) 80vw, (max-width: 960px) 50vw, 420px",
    prompt: "Close crop of bust and shoulders in the Black bodysuit: molded cups and wide straps lying flat, model in a low-back top with no bra straps showing.",
    title: "Your bra is built in",
    text: "Molded cups lift and shape without wires. Wide straps spread the weight, so nothing slips or digs in.",
  },
  {
    className: "tile",
    ratio: 16 / 9,
    sizes: "(max-width: 600px) 80vw, (max-width: 960px) 50vw, 420px",
    prompt: "Waist-up side profile of a model in the Cocoa bodysuit, one hand on her waist, showing one smooth line from bust to hip. Warm beige backdrop, soft daylight, body unretouched.",
    title: "Smooths without squeezing",
    text: "Medium compression through the waist and tummy evens out lines under fitted outfits, and you can still sit, eat and breathe normally.",
  },
];

/**
 * "One layer instead of three". Tile photos: product metafield custom.lp_bento_images
 * (list, in order). A tile without a photo shows its image prompt, as in the design.
 */
export function Bento({ images }: { images: LpImage[] }) {
  const { bento } = useCopy();
  return (
    <section className="section" aria-labelledby="h-replace">
      <div className="wrap grid">
        <div className="section-head">
          <p className="eyebrow">{bento.eyebrow}</p>
          <h2 className="display h-l" id="h-replace">
            {bento.title}
          </h2>
          <p className="lede">{bento.lede}</p>
        </div>
        <div className="bento">
          {BENTO.map((tile, index) => {
            const alt = bento.alts[index];
            const image = images[index] && alt ? { ...images[index], altText: alt } : images[index];
            const words = bento.tiles[index] ?? tile;
            return (
              <article className={tile.className} key={tile.title}>
                <div className="media">
                  {image ? (
                    <SlotImage image={image} ratio={tile.ratio} widths={[400, 640, 960, 1280]} sizes={tile.sizes} />
                  ) : (
                    // Shown until the photo is uploaded to custom.lp_bento_images in Shopify.
                    <div className="prompt">
                      <b>{bento.imagePrompt}</b>
                      <p>{tile.prompt}</p>
                    </div>
                  )}
                </div>
                <div className="tile-body">
                  <h3>{words.title}</h3>
                  <p>{words.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * "Same dress. Same light." Shown only when both photos exist in Shopify:
 * metafields custom.lp_before_image and custom.lp_after_image.
 */
export function BeforeAfter({ before, after }: { before: LpImage | null; after: LpImage | null }) {
  const [position, setPosition] = useState(50);
  if (!before || !after) return null;
  return (
    <section className="section" aria-labelledby="h-ba">
      <div className="wrap grid">
        <div className="ba-copy">
          <p className="eyebrow">Side by side</p>
          <h2 className="display h-l" id="h-ba">
            Same dress. Same light.
          </h2>
          <p className="lede">
            The only difference is what's underneath. Drag the line to compare the same look with and without the
            bodysuit.
          </p>
        </div>
        <div className="ba" style={{ ["--pos" as string]: `${position}%` }}>
          <div className="ba-layer ba-before">
            <SlotImage image={before} ratio={4 / 3} widths={[480, 800, 1200, 1600]} sizes="(max-width: 960px) 100vw, 860px" />
          </div>
          <div className="ba-layer ba-after">
            <SlotImage image={after} ratio={4 / 3} widths={[480, 800, 1200, 1600]} sizes="(max-width: 960px) 100vw, 860px" />
          </div>
          <span className="ba-label ba-label--l" aria-hidden="true">
            Without
          </span>
          <span className="ba-label ba-label--r" aria-hidden="true">
            With {BRAND.name}
          </span>
          <div className="ba-handle" aria-hidden="true">
            <span className="ba-knob">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l-6 6 6 6" />
                <path d="M15 6l6 6-6 6" />
              </svg>
            </span>
          </div>
          <input
            className="ba-range"
            type="range"
            min={5}
            max={95}
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
            aria-label="Compare without and with the bodysuit"
          />
        </div>
      </div>
    </section>
  );
}

/** "Three shades, matched to you": the shade photos come from the product's variant images. */
export function ShadeFinder({
  shades,
  fromPrice,
  onChoose,
}: {
  shades: Shade[];
  fromPrice: string | null;
  onChoose: (shade: string) => void;
}) {
  const [current, setCurrent] = useState(shades[0]?.name ?? "");
  const { shadeGuide: t } = useCopy();
  const shade = shades.find((option) => option.name === current) ?? shades[0];
  if (!shade) return null;
  return (
    <section className="section section--tint" aria-labelledby="h-shades">
      <div className="wrap grid">
        <div className="section-head">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="display h-l" id="h-shades">
            {t.title(shades.length)}
          </h2>
          <p className="lede">{t.lede}</p>
        </div>
        <div className="finder">
          <div className="finder-stage" style={{ background: shade.stage }}>
            {shade.image ? (
              <img
                src={shopifyImageUrl(shade.image.url, { width: 900 })}
                srcSet={[480, 720, 900, 1200]
                  .filter((width) => !shade.image?.width || width <= shade.image.width)
                  .map((width) => `${shopifyImageUrl(shade.image!.url, { width })} ${width}w`)
                  .join(", ")}
                sizes="(max-width: 960px) 100vw, 640px"
                alt={t.alt(shade.label)}
                width={900}
                height={900}
                loading="lazy"
              />
            ) : null}
          </div>
          <fieldset className="finder-side">
            <legend className="sr-only">{t.compare}</legend>
            {shades.map((option) => (
              <label className="finder-opt" key={option.name}>
                <input
                  type="radio"
                  name="finder"
                  value={option.name}
                  checked={option.name === shade.name}
                  onChange={() => setCurrent(option.name)}
                />
                <span className="dot" style={{ background: option.hex }} />
                <span>
                  <span className="finder-name">{option.label}</span>
                  {option.description ? <span className="finder-desc">{option.description}</span> : null}
                </span>
              </label>
            ))}
            <button className="btn btn--block" type="button" onClick={() => onChoose(shade.name)}>
              <span>{t.choose(shade.label)}</span>
              {fromPrice ? <span>{t.from(fromPrice)}</span> : null}
            </button>
          </fieldset>
        </div>
      </div>
    </section>
  );
}

/** "Find your size": supplier chart (cm / inches) and the care label. */
export function SizeGuide() {
  const { sizeGuide: t } = useCopy();
  return (
    <section className="section" id="size" aria-labelledby="h-size">
      <div className="wrap grid">
        <div className="section-head">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="display h-l" id="h-size">
            {t.title}
          </h2>
          <p className="lede">{t.lede}</p>
        </div>
        <div className="fit-table">
          <SizeTable />
        </div>
        <div className="label-col">
          <div className="care">
            <h3>{t.label}</h3>
            <dl>
              <div>
                <dt>{t.feel}</dt>
                <dd>{t.feelText}</dd>
              </div>
              <div>
                <dt>{t.compression}</dt>
                <dd>{t.compressionText}</dd>
              </div>
              <div>
                <dt>{t.sizes}</dt>
                <dd>{ORDERABLE_SIZES.map((row) => row.size).join(", ")}</dd>
              </div>
              <div>
                <dt>{t.care}</dt>
                <dd>{t.careText}</dd>
              </div>
            </dl>
            <div className="care-icons" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                <path d="M4 10l3 16h18l3-16" />
                <path d="M4 10c4 3 8-3 12 0s8-3 12 0" />
                <path d="M12 15c1 2 2 4 2 6M17 15c0 2 1 4 2 6" />
              </svg>
              <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="5" y="5" width="22" height="22" />
                <path d="M10 16h12" />
              </svg>
              <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="5" y="5" width="22" height="22" />
                <circle cx="16" cy="16" r="7" />
                <path d="M5 5l22 22M27 5L5 27" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function bundleSentence(copy: LpCopy, offers: BundleOffer[]) {
  const parts = offers.map((offer) => {
    const price = formatMoney(offer.each, offer.currencyCode);
    if (offer.quantity === 1) return copy.faq.bundleOne(price);
    return copy.faq.bundleMany(offer.quantity, price);
  });
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")}, ${parts[parts.length - 1]}` : parts[0] ?? "";
}

export function Faq({ offers }: { offers: BundleOffer[] }) {
  const deliveryDate = useDeliveryDate();
  const copy = useCopy();
  const { faq } = copy;
  const first = ORDERABLE_SIZES[0]?.size;
  const last = ORDERABLE_SIZES[ORDERABLE_SIZES.length - 1]?.size;
  const sizeRange = first && last && first !== last ? faq.sizeRange(first, last) : first ?? "";
  const items = faq.items({ sizeRange, deliveryDate, bundles: bundleSentence(copy, offers) });
  return (
    <section className="section section--tint" aria-labelledby="h-faq">
      <div className="wrap grid">
        <div className="faq-head">
          <p className="eyebrow">{faq.eyebrow}</p>
          <h2 className="display h-l" id="h-faq">
            {faq.title}
          </h2>
          <p className="muted">
            {faq.somethingElse}
            <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>, {copy.hours}.
          </p>
        </div>
        <div className="faq-list">
          {items.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <span className="plus" aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ best }: { best: BundleOffer | undefined }) {
  const saleActive = useSaleActive();
  const { final: t } = useCopy();
  const heading = best ? t.heading(best.quantity, formatMoney(best.each, best.currencyCode)) : t.fallback;
  return (
    <section className="final" aria-labelledby="h-final">
      <div className="wrap grid">
        <div className="final-copy">
          <h2 className="display h-l" id="h-final">
            {heading}
          </h2>
          <p>{t.text}</p>
        </div>
        <div className="final-act">
          {saleActive ? (
            <div className="timer">
              <span>{t.priceEnds}</span>
              <span className="timer-digits">
                <CountdownText />
              </span>
            </div>
          ) : null}
          <a className="btn btn--light" href="#buy">
            {t.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
