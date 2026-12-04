
import { BrandLogo } from "~/components/BrandLogo";
import { CountdownText, useDeliveryDate, useSaleActive } from "~/components/lp/Countdown";
import { MobileMenu } from "~/components/lp/LpChrome";
import { type BundleOffer, type LpImage, type Shade, formatMoney } from "~/components/lp/product";
import type { Review } from "~/components/lp/Reviews";
import { SlotImage } from "~/components/lp/Sections";
import { SizeTable } from "~/components/lp/SizeTable";
import { shopifyImageUrl } from "~/lib/image";
import { BRAND, DELIVERY_DAYS, LP_PATH, SALE_NAME } from "~/lib/lp-config";

/* Home page sections, ported 1:1 from the original home page design file. Prices, shades,
   ratings and photos come from Shopify; empty photo slots show their image prompt. */

const PromptBox = ({ label = "Image prompt", text }: { label?: string; text: string }) => (
  <div className="prompt">
    <b>{label}</b>
    <p>{text}</p>
  </div>
);

/** Stars filled to a 0–5 rating, in the home page's amber. */
function Stars({ value }: { value: number }) {
  return (
    <span className="stars" aria-hidden="true">
      ★★★★★<span style={{ width: `${(value / 5) * 100}%` }}>★★★★★</span>
    </span>
  );
}

const Svg = ({ children, size = 18, stroke = "currentColor" }: { children: React.ReactNode; size?: number; stroke?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const Truck = (props: { size?: number; stroke?: string }) => (
  <Svg {...props}>
    <path d="M3 7h11v9H3z" />
    <path d="M14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </Svg>
);
const Returns = (props: { size?: number; stroke?: string }) => (
  <Svg {...props}>
    <path d="M4 12a8 8 0 1 0 3-6.2" />
    <path d="M4 4v4h4" />
  </Svg>
);

export type Rating = { average: number; count: number } | null;

/* ---------- Announcement, header, footer ---------- */

export function HomeAnnouncement({ maxSavePercent }: { maxSavePercent: number | null }) {
  const saleActive = useSaleActive();
  return (
    <div className="announce" role="region" aria-label="Offer">
      {saleActive && maxSavePercent ? (
        <>
          <strong>{SALE_NAME}:</strong> up to {maxSavePercent}% off bundles. Free shipping worldwide.
        </>
      ) : (
        <>Free worldwide shipping on every order · 30-day returns</>
      )}
    </div>
  );
}

/** `hasReviews` false drops the Reviews links while the reviews section is hidden. */
export function HomeHeader({ hasReviews }: { hasReviews: boolean }) {
  return (
    <header className="header">
      <div className="wrap">
        <MobileMenu
          links={[
            { href: LP_PATH, label: "Shop now" },
            { href: "#size", label: "Size guide" },
            ...(hasReviews ? [{ href: "#reviews", label: "Reviews" }] : []),
            { href: BRAND.trackOrderUrl, label: "Track my order" },
            { href: "/contact", label: "Contact us" },
          ]}
        />
        <nav className="nav" aria-label="Main">
          <a href={LP_PATH}>Shop now</a>
          <a href="#size">Size guide</a>
          {hasReviews ? <a href="#reviews">Reviews</a> : null}
        </nav>
        <a className="logo" href={BRAND.homeUrl} aria-label={`${BRAND.name} home`}>
          <BrandLogo height={30} />
        </a>
        <div className="header-end">
          <a className="hide-sm" href={BRAND.trackOrderUrl}>
            Track my order
          </a>
          <a className="hide-sm" href="/contact">
            Contact us
          </a>
        </div>
      </div>
    </header>
  );
}

export function HomeFooter({ hasReviews }: { hasReviews: boolean }) {
  return (
    <footer className="footer">
      <div className="wrap grid">
        <div className="footer-brand">
          <BrandLogo height={32} onDark lazy />
          <p>{BRAND.tagline}</p>
          <p>
            <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
            <br />
            {BRAND.hours}
          </p>
        </div>
        <nav className="footer-col" aria-labelledby="f-shop">
          <h2 id="f-shop">Shop</h2>
          <a href={LP_PATH}>Mid-Thigh Bodysuit</a>
          <a href="#size">Size guide</a>
          {hasReviews ? <a href="#reviews">Reviews</a> : null}
          <a href={BRAND.trackOrderUrl}>Track my order</a>
        </nav>
        <nav className="footer-col" aria-labelledby="f-help">
          <h2 id="f-help">Help</h2>
          <a href="/contact">Contact us</a>
          <a href="/policies/shipping-policy">Shipping</a>
          <a href="/policies/refund-policy">Refunds &amp; returns</a>
          <a href="/policies/privacy-policy">Privacy policy</a>
          <a href="/policies/terms-of-service">Terms of service</a>
        </nav>
        <div className="legal">
          <span>
            © {new Date().getFullYear()} {BRAND.name}
          </span>
          <span>Secure checkout by Shopify</span>
        </div>
      </div>
    </footer>
  );
}

/* ---------- Hero ---------- */

export function HomeHero({
  rating,
  image,
  cardImage,
  best,
}: {
  rating: Rating;
  image: LpImage | null;
  cardImage: LpImage | null;
  best: BundleOffer | undefined;
}) {
  const deliveryDate = useDeliveryDate();
  return (
    <section className="wrap grid hero" aria-labelledby="h-hero">
      <div className="hero-copy">
        {rating ? (
          <a className="hero-rating" href="#reviews">
            <Stars value={rating.average} />
            <span>
              <strong>{rating.average.toFixed(1)}</strong> from {rating.count.toLocaleString("en-US")} review{rating.count === 1 ? "" : "s"}
            </span>
          </a>
        ) : null}
        <h1 className="h h-xxl" id="h-hero">
          Smooth from bust to thigh, in one seamless layer.
        </h1>
        <p className="lede">
          The Mid-Thigh Bodysuit does the job of three: molded cups instead of a bra, light compression instead of
          shaping shorts, and mid-thigh legs instead of anti-chafe shorts. Comfortable enough to wear from morning
          to night.
        </p>
        <div className="hero-ctas">
          <a className="btn" href={LP_PATH}>
            Shop the bodysuit
          </a>
          <a className="btn btn--ghost" href="#size">
            Find your size
          </a>
        </div>
        <div className="hero-facts">
          <span>
            <Truck />
            Arrives by{" "}
            <strong style={{ color: "var(--ink)", fontWeight: 600 }}>{deliveryDate ?? `${DELIVERY_DAYS} days`}</strong>
          </span>
          <span>
            <Returns />
            30-day returns
          </span>
        </div>
      </div>
      <div className="hero-media">
        <div className="hero-img">
          {image ? (
            <SlotImage
              image={image}
              ratio={4 / 5}
              widths={[480, 720, 960, 1200, 1500]}
              sizes="(max-width: 960px) 100vw, 640px"
              className="slot-img"
              eager
            />
          ) : (
            <PromptBox text="Editorial portrait, 4:5. A curvy woman (US size 12–14) with long dark wavy hair stands relaxed in the Cocoa Mid-Thigh Bodysuit, three-quarter front angle, cropped from head to mid-thigh, soft smile, one hand resting on her hip. Plain warm light-grey wall (#E8E3DE), soft diffused daylight from the left, natural unretouched skin. Leave the bottom-left corner calm for the product card overlay. No text." />
          )}
        </div>
        <a className="hero-card" href={LP_PATH}>
          {cardImage ? (
            <img
              src={shopifyImageUrl(cardImage.url, { width: 144, height: 144, crop: "center" })}
              alt=""
              width={72}
              height={72}
            />
          ) : null}
          <span>
            <strong>Mid-Thigh Bodysuit</strong>
            {best ? (
              <span>
                From {formatMoney(best.each, best.currencyCode)} each in a {best.quantity}-pack
              </span>
            ) : null}
          </span>
        </a>
      </div>
    </section>
  );
}

/* ---------- Promises ---------- */

export function Promises() {
  const items = [
    {
      icon: (
        <Svg size={26} stroke="var(--plum)">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
        </Svg>
      ),
      title: "Free worldwide shipping",
      text: "On every order, no minimum",
    },
    { icon: <Truck size={26} stroke="var(--plum)" />, title: `Arrives in about ${DELIVERY_DAYS} days`, text: "Tracking link sent by email" },
    { icon: <Returns size={26} stroke="var(--plum)" />, title: "30-day returns", text: "Size exchanges, subject to stock" },
    {
      icon: (
        <Svg size={26} stroke="var(--plum)">
          <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" />
          <path d="M9 12l2 2 4-4" />
        </Svg>
      ),
      title: "Secure checkout",
      text: "Powered by Shopify",
    },
  ];
  return (
    <section className="promises" aria-label="What you get with every order">
      <div className="wrap">
        <ul>
          {items.map((item) => (
            <li key={item.title}>
              {item.icon}
              <span>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Shop by shade ---------- */

export function ShopByShade({ shades, price }: { shades: Shade[]; price: string | null }) {
  if (!shades.length) return null;
  return (
    <section className="section" aria-labelledby="h-shop">
      <div className="wrap grid">
        <div className="head-row">
          <h2 className="h h-l" id="h-shop">
            Find your shade
          </h2>
          <p className="lede muted">
            Shapewear blends in best when it matches your skin, not your outfit. Pick the shade closest to yours,
            and mix shades in any bundle.
          </p>
        </div>
        <div className="products">
          {shades.map((shade) => (
            <a className="card" href={`${LP_PATH}?shade=${encodeURIComponent(shade.name)}`} key={shade.name}>
              <div className="card-img" style={{ background: shade.stage }}>
                {shade.image ? (
                  <SlotImage
                    image={{ ...shade.image, altText: `Mid-Thigh Bodysuit in ${shade.label}` }}
                    ratio={4 / 5}
                    widths={[400, 600, 800, 1000]}
                    sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 420px"
                  />
                ) : null}
              </div>
              <div className="card-row">
                <span className="card-name">
                  <span className="card-dot" style={{ background: shade.hex }} />
                  {shade.label}
                </span>
                {price ? <span className="card-price">{price}</span> : null}
              </div>
              {shade.description ? <p className="card-sub">{shade.description}</p> : null}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Bundle band ---------- */

export function BundleBand({ offers }: { offers: BundleOffer[] }) {
  const saleActive = useSaleActive();
  if (!offers.length) return null;
  return (
    <section className="bundle" aria-labelledby="h-bundle">
      <div className="wrap grid">
        <div className="bundle-copy">
          <h2 className="h h-l" id="h-bundle">
            Build your set. Pay less for each.
          </h2>
          <p>Mix any shades and sizes. Your bundle discount comes off automatically at checkout, no code needed.</p>
          {saleActive ? (
            <div className="timer">
              <span>{SALE_NAME} price ends in</span>
              <b>
                <CountdownText />
              </b>
            </div>
          ) : null}
          <a className="btn btn--white" href={`${LP_PATH}#buy`} style={{ justifySelf: "start", marginTop: 8 }}>
            Choose your bundle
          </a>
        </div>
        <div className="tiers">
          {offers.map((offer, index) => {
            const best = index === offers.length - 1 && offers.length > 1;
            return (
              <div className={`tier${best ? " tier--best" : ""}`} key={offer.quantity}>
                {offer.tag ? <span className={`tier-tag${best ? "" : " tier-tag--ghost"}`}>{offer.tag}</span> : null}
                <span className="tier-qty">
                  {offer.name}
                  {offer.savePercent ? <span className="tier-off">{offer.savePercent}% OFF</span> : null}
                </span>
                <span className="tier-price">{formatMoney(offer.each, offer.currencyCode)}</span>
                <span className="tier-each">
                  {offer.quantity === 1 ? "Single price" : `each, ${formatMoney(offer.total, offer.currencyCode)} total`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Benefits ---------- */

const BENEFITS = [
  {
    title: "Your bra is built in",
    text: "Molded cups lift and shape without wires. Wide straps spread the weight, so nothing slips or digs in.",
    prompt:
      "Tight close-up of chest and shoulders in the Cocoa bodysuit, front three-quarter, cropped chin to below the bust band. Molded cups with a natural lift and no wire outline, wide straps lying flat. Light-grey wall, soft daylight, 1:1.",
  },
  {
    title: "Smooths without squeezing",
    text: "Light compression evens out your waist, tummy and hips under fitted clothes, and you can still sit, eat and breathe.",
    prompt:
      "Side-profile close-up from under the bust to the upper thigh in the Cocoa bodysuit, hand resting on the waist. One smooth line over waist and hip, no rolls at any edge. Light-grey wall, soft daylight, 1:1.",
  },
  {
    title: "No more thigh chafe",
    text: "The legs end at mid-thigh, right where thighs rub, so dresses work even on the hottest days.",
    prompt:
      "Close-up of the upper thighs mid-step, a cream linen dress hem lifted by movement to show the Cocoa leg ending flat at mid-thigh, not rolled. Light-grey wall, soft daylight, 1:1.",
  },
];

export function Benefits({ images }: { images: LpImage[] }) {
  return (
    <section className="section" aria-labelledby="h-why">
      <div className="wrap grid">
        <div className="head-row">
          <h2 className="h h-l" id="h-why">
            One layer instead of three
          </h2>
          <p className="lede muted">A bra, shaping shorts and anti-chafe shorts, replaced by one seamless piece.</p>
        </div>
        <div className="benefits">
          {BENEFITS.map((benefit, index) => (
            <article className="benefit" key={benefit.title}>
              <div className="benefit-img">
                {images[index] ? (
                  <SlotImage
                    image={images[index]}
                    ratio={1}
                    widths={[320, 480, 640, 900]}
                    sizes="(max-width: 520px) 100vw, (max-width: 900px) 160px, 420px"
                    className="slot-img"
                  />
                ) : (
                  <PromptBox label="Image prompt: close-up" text={benefit.prompt} />
                )}
              </div>
              <h3 className="h h-m">{benefit.title}</h3>
              <p>{benefit.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Wear it under ---------- */

const LOOKS = [
  {
    caption: "Bodycon dresses",
    prompt:
      "Woman in a fitted black bodycon midi dress, side angle, smooth line from bust to knee, no visible underwear lines. Light-grey wall, 3:4.",
  },
  {
    caption: "Jeans and a tucked tee",
    prompt:
      "Woman in high-rise straight jeans and a tucked-in fitted white tee, no bra lines, smooth tuck at the waist. Light-grey wall, 3:4.",
  },
  {
    caption: "Slip dresses",
    prompt:
      "Woman in a bias-cut satin slip dress in champagne, Nude bodysuit underneath, nothing showing through. Light-grey wall, 3:4.",
  },
  {
    caption: "Workwear",
    prompt:
      "Woman in a fitted knit pencil skirt and tucked blouse for the office, walking, smooth silhouette. Light-grey wall, 3:4.",
  },
];

export function Looks({ images }: { images: LpImage[] }) {
  return (
    <section className="section" aria-labelledby="h-looks" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="grid">
          <div className="head-row">
            <h2 className="h h-l" id="h-looks">
              Wear it under anything
            </h2>
            <a className="text-link" href={LP_PATH}>
              Shop the bodysuit
            </a>
          </div>
        </div>
        <div className="looks">
          {LOOKS.map((look, index) => (
            <figure className="look" key={look.caption}>
              <div className="look-img">
                {images[index] ? (
                  <SlotImage
                    image={images[index]}
                    ratio={3 / 4}
                    widths={[300, 450, 600, 800]}
                    sizes="(max-width: 900px) 72vw, 310px"
                    className="slot-img"
                  />
                ) : (
                  <PromptBox text={look.prompt} />
                )}
              </div>
              <figcaption>{look.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Find your size ---------- */

export function FitSection() {
  return (
    <section className="section fit" id="size" aria-labelledby="h-size">
      <div className="wrap grid">
        <div className="fit-copy">
          <h2 className="h h-l" id="h-size">
            Find your size in a minute
          </h2>
          <p className="lede">Grab a soft tape measure and check three spots: your bust, your natural waist and the widest part of your hips.</p>
          <p className="muted">
            Between two sizes? Go with your larger measurement. The last column tells you exactly which size to
            order.
          </p>
          <a className="text-link" href={`${LP_PATH}#buy`} style={{ justifySelf: "start" }}>
            Shop your size
          </a>
        </div>
        <div className="fit-table">
          <SizeTable />
        </div>
      </div>
    </section>
  );
}

/* ---------- Reviews summary ---------- */

/**
 * Rating summary and three review tiles, from the same "reviews" metaobjects as
 * the landing page. Reviews with a photo come first; the full list is on the
 * landing page. Hidden while there are no reviews.
 */
export function ReviewsSummary({ rating, reviews }: { rating: Rating; reviews: Review[] }) {
  if (!rating) return null;
  const picks = [...reviews.filter((review) => review.photo), ...reviews.filter((review) => !review.photo)].slice(0, 3);
  return (
    <section className="section" id="reviews" aria-labelledby="h-reviews">
      <div className="wrap grid">
        <div className="rating-block">
          <div className="rating-big">
            <h2 className="h h-l" id="h-reviews">
              What our customers say
            </h2>
            <span className="rating-num" aria-hidden="true">
              {rating.average.toFixed(1)}
            </span>
            <Stars value={rating.average} />
            <p className="lede muted">
              Rated {rating.average.toFixed(1)} out of 5 from {rating.count.toLocaleString("en-US")} review{rating.count === 1 ? "" : "s"}.
            </p>
            <a className="btn btn--ghost" href={`${LP_PATH}#reviews`} style={{ justifySelf: "start" }}>
              Read the reviews
            </a>
          </div>
          <div className="rating-side">
            <ul className="ugc" aria-label="Customer reviews">
              {picks.map((review) => (
                <li key={review.id} className={review.photo ? "ugc-review ugc-review--photo" : "ugc-review"}>
                  {review.photo ? (
                    <span className="ugc-photo">
                      <SlotImage
                        image={{ ...review.photo, altText: review.photo.altText || `Photo from ${review.name}` }}
                        ratio={4 / 3}
                        widths={[240, 360, 480]}
                        sizes="(max-width: 600px) 68vw, 240px"
                        className="slot-img"
                      />
                    </span>
                  ) : null}
                  <span className="ugc-body">
                    <span className="ugc-stars" role="img" aria-label={`${review.rating.toFixed(1)} out of 5 stars`}>
                      <Stars value={review.rating} />
                    </span>
                    {review.title ? <strong className="ugc-title">{review.title}</strong> : null}
                    <q className="ugc-text">{review.body}</q>
                    <span className="ugc-name">
                      {review.name}
                      {review.verified ? <span className="ugc-verified">Verified</span> : null}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

export function HomeFaq() {
  const items = [
    {
      q: "How strong is the compression?",
      a: "Light. It smooths and evens out lines rather than squeezing you in, so you can wear it comfortably all day.",
    },
    {
      q: "Is there an opening for the bathroom?",
      a: "No. It's one seamless piece with no crotch opening, which keeps the front smooth under clothes. Slip the straps down when you need the restroom.",
    },
    {
      q: "How long does delivery take?",
      a: `Shipping is free worldwide with no minimum spend. Orders arrive in about ${DELIVERY_DAYS} days, and your tracking link is emailed when your order ships.`,
    },
    {
      q: "What if it doesn't fit?",
      a: `You have 30 days to return unworn items or swap for another size, subject to stock. Email ${BRAND.email} and we'll take it from there.`,
    },
    {
      q: "How do I wash it?",
      a: "Hand wash cold and lay flat to dry. Skip the tumble dryer: heat wears out the stretch.",
    },
  ];
  return (
    <section className="section" aria-labelledby="h-faq" style={{ background: "var(--blush)" }}>
      <div className="wrap grid">
        <div className="faq-head">
          <h2 className="h h-l" id="h-faq">
            Questions, answered
          </h2>
          <p className="muted">
            Something else? Email <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>, {BRAND.hours}.
          </p>
        </div>
        <div className="faq-list">
          {items.map((item) => (
            <details key={item.q}>
              <summary>
                {item.q}
                <span className="plus" aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Closing ---------- */

const NUMBER_WORDS = ["", "One", "Two", "Three", "Four", "Five", "Six"];

export function Closing({ best, image }: { best: BundleOffer | undefined; image: LpImage | null }) {
  const heading =
    best && best.quantity > 1
      ? `${NUMBER_WORDS[best.quantity] ?? best.quantity} bodysuits, ${formatMoney(best.each, best.currencyCode)} each.`
      : "Smooth under everything you wear.";
  return (
    <section className="section closing" aria-labelledby="h-close" style={{ paddingTop: "var(--sec-y)" }}>
      <div className="wrap grid">
        <div className="closing-inner">
          <div className="closing-copy">
            <h2 className="h h-l" id="h-close">
              {heading}
            </h2>
            <p className="lede">
              One to wear, one to spare, one in the wash. Mix Cocoa, Carbon Black and Blush Pink in any sizes, with
              free shipping worldwide.
            </p>
            <a className="btn" href={`${LP_PATH}#buy`} style={{ justifySelf: "start" }}>
              Choose your bundle
            </a>
          </div>
          <div className="closing-img">
            {image ? (
              <SlotImage
                image={image}
                ratio={4 / 3}
                widths={[480, 720, 960, 1200]}
                sizes="(max-width: 900px) 100vw, 640px"
                className="slot-img"
              />
            ) : (
              <PromptBox text="Flat lay of three Mid-Thigh Bodysuits folded side by side, Cocoa, Carbon Black and Blush Pink, on a soft linen surface, top-down, soft daylight, generous empty space. No text." />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
