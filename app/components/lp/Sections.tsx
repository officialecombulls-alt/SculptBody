import { useState } from "react";

import { shopifyImageUrl } from "~/lib/image";
import { BRAND, DELIVERY_RANGE, ORDERABLE_SIZES, orderableSizeRange } from "~/lib/lp-config";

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
    ratio: 4 / 5,
    sizes: "(max-width: 600px) 100vw, (max-width: 960px) 50vw, 320px",
    prompt: "Waist-up side profile of a model in the Cocoa bodysuit, one hand on her waist, showing one smooth line from bust to hip. Warm beige backdrop, soft daylight, body unretouched.",
    title: "Smooths without squeezing",
    text: "Light compression through the waist and tummy evens out lines under fitted outfits, and you can still sit, eat and breathe normally.",
  },
  {
    className: "tile",
    ratio: 4 / 5,
    sizes: "(max-width: 600px) 100vw, (max-width: 960px) 50vw, 320px",
    prompt: "Close crop of bust and shoulders in the Black bodysuit: molded cups and wide straps lying flat, model in a low-back top with no bra straps showing.",
    title: "Your bra is built in",
    text: "Molded cups lift and shape without wires. Wide straps spread the weight, so nothing slips or digs in.",
  },
  {
    className: "tile",
    ratio: 4 / 5,
    sizes: "(max-width: 600px) 100vw, (max-width: 960px) 50vw, 320px",
    prompt: "Model mid-stride in a short summer dress, hem lifted by movement to show the Nude legs ending flat at mid-thigh.",
    title: "No more thigh chafe",
    text: "The legs end right where thighs rub, so dresses work even on hot days.",
  },
  {
    className: "tile",
    ratio: 4 / 5,
    sizes: "(max-width: 600px) 100vw, (max-width: 960px) 50vw, 320px",
    prompt: "Back view of a model in a tight white ribbed dress, bodysuit underneath: no seams, hooks or panty lines.",
    title: "Nothing to show through",
    text: "No side seams, hooks or panty lines under fitted clothes.",
  },
];

/**
 * "One layer instead of three". Tile photos: product metafield custom.lp_bento_images
 * (list, in order). A tile without a photo shows its image prompt, as in the design.
 */
export function Bento({ images }: { images: LpImage[] }) {
  return (
    <section className="section" aria-labelledby="h-replace">
      <div className="wrap grid">
        <div className="section-head">
          <p className="eyebrow">Why it works</p>
          <h2 className="display h-l" id="h-replace">
            One layer instead of three
          </h2>
          <p className="lede">
            Your bra, your shaping shorts and your anti-chafe shorts, replaced by one seamless piece you can wear
            all day.
          </p>
        </div>
        <div className="bento">
          {BENTO.map((tile, index) => {
            const image = images[index];
            return (
              <article className={tile.className} key={tile.title}>
                <div className="media">
                  {image ? (
                    <SlotImage image={image} ratio={tile.ratio} widths={[400, 640, 960, 1280]} sizes={tile.sizes} />
                  ) : (
                    // Shown until the photo is uploaded to custom.lp_bento_images in Shopify.
                    <div className="prompt">
                      <b>Image prompt</b>
                      <p>{tile.prompt}</p>
                    </div>
                  )}
                </div>
                <div className="tile-body">
                  <h3>{tile.title}</h3>
                  <p>{tile.text}</p>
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
  const shade = shades.find((option) => option.name === current) ?? shades[0];
  if (!shade) return null;
  const count = ["Zero", "One", "Two", "Three", "Four", "Five", "Six"][shades.length] ?? String(shades.length);
  return (
    <section className="section section--tint" aria-labelledby="h-shades">
      <div className="wrap grid">
        <div className="section-head">
          <p className="eyebrow">Shade guide</p>
          <h2 className="display h-l" id="h-shades">
            {count} shades, matched to you
          </h2>
          <p className="lede">
            Shapewear blends in best when it matches your skin, not your outfit. Pick the shade closest to
            yours.
          </p>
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
                alt={`Mid-Thigh Bodysuit in ${shade.label}`}
                width={900}
                height={900}
                loading="lazy"
              />
            ) : null}
          </div>
          <fieldset className="finder-side">
            <legend className="sr-only">Compare shades</legend>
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
              <span>Choose {shade.label}</span>
              {fromPrice ? <span>From {fromPrice}</span> : null}
            </button>
          </fieldset>
        </div>
      </div>
    </section>
  );
}

/** "Find your size": supplier chart (cm / inches) and the care label. */
export function SizeGuide() {
  return (
    <section className="section" id="size" aria-labelledby="h-size">
      <div className="wrap grid">
        <div className="section-head">
          <p className="eyebrow">Size guide</p>
          <h2 className="display h-l" id="h-size">
            Find your size in a minute
          </h2>
          <p className="lede">
            Grab a soft tape measure and check three spots: your bust, your natural waist and the widest part of
            your hips. Then match them below.
          </p>
        </div>
        <div className="fit-table">
          <SizeTable />
          <p className="tip">
            <strong>Between two sizes?</strong> Go with your larger measurement. The last column tells you exactly
            which size to order.
          </p>
        </div>
        <div className="label-col">
          <div className="care">
            <h3>On the label</h3>
            <dl>
              <div>
                <dt>Feel</dt>
                <dd>Soft, breathable stretch knit</dd>
              </div>
              <div>
                <dt>Compression</dt>
                <dd>Light, for all-day smoothing</dd>
              </div>
              <div>
                <dt>Sizes</dt>
                <dd>{ORDERABLE_SIZES.map((row) => row.size).join(", ")}</dd>
              </div>
              <div>
                <dt>Care</dt>
                <dd>Hand wash cold, lay flat to dry. No tumble dryer.</dd>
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

function bundleSentence(offers: BundleOffer[]) {
  const parts = offers.map((offer, index) => {
    const price = formatMoney(offer.each, offer.currencyCode);
    if (offer.quantity === 1) return `1 for ${price}`;
    const last = index === offers.length - 1;
    return `${offer.quantity} for ${price} each`;
  });
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")}, ${parts[parts.length - 1]}` : parts[0] ?? "";
}

export function Faq({ offers }: { offers: BundleOffer[] }) {
  const deliveryDate = useDeliveryDate();
  const items: Array<[string, string]> = [
    [
      "How strong is the compression?",
      "Light. It smooths and evens out lines rather than squeezing you in, so it stays comfortable from morning to night. If you want a waist-trainer squeeze, this isn’t it.",
    ],
    [
      "Is there an opening for the bathroom?",
      "No. It’s one seamless piece with no crotch opening, which keeps the front smooth under clothes. Slip the straps down when you need the restroom.",
    ],
    [
      "Which size should I order?",
      `Measure your bust, waist and hips and match them to a size from ${orderableSizeRange()} in the size guide above. If your waist and hips fall in different sizes, choose the size for your larger measurement. For extra comfort in everyday wear, go one size up.`,
    ],
    [
      "Will it show under tight or white clothes?",
      "There are no side seams, hooks or panty lines to show through. Under white or light fabrics, choose the shade closest to your skin tone, not the color of your clothes.",
    ],
    [
      "Will the legs roll up?",
      "The legs are knit to lie flat on the thigh. Rolling almost always means the size is too small, so size up if you’re in between.",
    ],
    ["How do I wash it?", "Hand wash cold and lay flat to dry. Skip the dryer: heat wears out the stretch."],
    [
      "When will my order arrive?",
      `Orders arrive in ${DELIVERY_RANGE}${deliveryDate ? `, so order today for delivery around ${deliveryDate}` : ""}. The shipping cost is shown at checkout before you pay, and your tracking link is emailed when it ships.`,
    ],
    [
      "How does the bundle discount work?",
      `The more you add, the less each costs: ${bundleSentence(offers)}. Mix any shades and sizes. The discount comes off automatically at checkout, no code needed.`,
    ],
  ];
  return (
    <section className="section section--tint" aria-labelledby="h-faq">
      <div className="wrap grid">
        <div className="faq-head">
          <p className="eyebrow">Good to know</p>
          <h2 className="display h-l" id="h-faq">
            Questions, answered
          </h2>
          <p className="muted">
            Something else? Email <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>, {BRAND.hours}.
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
  const words = ["", "One bodysuit", "Two bodysuits", "Three bodysuits", "Four bodysuits"];
  const heading = best
    ? `${words[best.quantity] ?? `${best.quantity} bodysuits`}, ${formatMoney(best.each, best.currencyCode)} each`
    : "Choose your bundle";
  return (
    <section className="final" aria-labelledby="h-final">
      <div className="wrap grid">
        <div className="final-copy">
          <h2 className="display h-l" id="h-final">
            {heading}
          </h2>
          <p>One to wear, one to spare, one in the wash. Mix any shades and sizes.</p>
        </div>
        <div className="final-act">
          {saleActive ? (
            <div className="timer">
              <span>Price ends in</span>
              <span className="timer-digits">
                <CountdownText />
              </span>
            </div>
          ) : null}
          <a className="btn btn--light" href="#buy">
            Choose your bundle
          </a>
        </div>
      </div>
    </section>
  );
}
