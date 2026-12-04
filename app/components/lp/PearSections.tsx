import { shopifyImageUrl } from "~/lib/image";
import { BRAND, DELIVERY_DAYS } from "~/lib/lp-config";

import { Icon } from "./BuyBox";
import type { LpImage } from "./product";

const ZONES = [
  { swatch: "#E8D9CE", name: "Waist & tummy", text: "Light compression · smoothing effect" },
  { swatch: "#E3C29E", name: "Bust", text: "Built-in molded cups · lift without wires" },
  { swatch: "#B9825F", name: "Thighs", text: "Mid-thigh legs · no chafing" },
  { swatch: "#5B3B31", name: "Back & sides", text: "Seamless knit · no visible lines" },
];

const CALLOUTS = ["Seamless fit", "Breathable fabric", "All-day comfort", "30-day returns"];

const Check = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#111" />
    <path d="M7 12.5l3.2 3L17 9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * "Compression, crafted for you": where the bodysuit works, plus a product photo
 * with callouts. Photo: product metafield custom.lp_compression_image (one file);
 * until it's uploaded the slot shows the image prompt.
 */
export function Compression({ image }: { image: LpImage | null }) {
  return (
    <section className="section section--tint comp" aria-labelledby="h-comp">
      <div className="wrap grid">
        <div className="comp-copy">
          <p className="comp-kicker">From smooth to sculpted.</p>
          <h2 className="display h-l comp-title" id="h-comp">
            Compression,
            <br />
            crafted for you.
          </h2>
          <p className="comp-sub">One light level. Smooth all day.</p>
          <ul className="comp-list">
            {ZONES.map((zone) => (
              <li key={zone.name}>
                <span className="comp-swatch" style={{ background: zone.swatch }} aria-hidden="true" />
                <span>
                  <strong>{zone.name}</strong>
                  <span>{zone.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="comp-visual">
          <div className="comp-media">
            {image ? (
              <img
                src={shopifyImageUrl(image.url, { width: 900 })}
                srcSet={[480, 720, 900, 1200]
                  .filter((width) => !image.width || width <= image.width)
                  .map((width) => `${shopifyImageUrl(image.url, { width })} ${width}w`)
                  .join(", ")}
                sizes="(max-width: 960px) 100vw, 560px"
                alt={image.altText ?? "Sculpt Bodysuit"}
                width={900}
                height={1100}
                loading="lazy"
              />
            ) : (
              <div className="prompt">
                <b>Image prompt</b>
                <p>
                  Cut-out product shot of the Cocoa Sculpt Bodysuit, three-quarter front view, on a plain light grey
                  background with a soft dotted halo behind it. No model, no text, subject centred with space on both
                  sides for the callout labels.
                </p>
              </div>
            )}
          </div>
          {CALLOUTS.map((label, index) => (
            <span className={`comp-tag comp-tag--${index + 1}`} key={label}>
              <Check />
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const TRUST = [
  { icon: "home", title: "In Stock", text: "In stock and ready to ship. Get your bodysuit now!" },
  {
    icon: "clock",
    title: "Fast Delivery",
    text: `Arrives in about ${DELIVERY_DAYS} days, with a tracking link emailed when it ships.`,
  },
  { icon: "truck", title: "Free Shipping", text: "Enjoy free shipping worldwide on every order, with no minimum spend." },
  { icon: "card", title: "Secure Checkout", text: "Secure Shopify checkout with encrypted payment options." },
  { icon: "chat", title: "Support", text: `Email ${BRAND.email}. We're here to answer questions and help with sizing.` },
];

/** Five promises with icons, as in Pear's footer strip, using Sculptbody's own terms. */
export function TrustStrip() {
  return (
    <section className="trust" aria-label="Why shop with us">
      <div className="wrap">
        <ul className="trust-list">
          {TRUST.map((item) => (
            <li key={item.title}>
              <Icon name={item.icon} size={30} />
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
