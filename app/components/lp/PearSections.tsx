import { shopifyImageUrl } from "~/lib/image";
import { BRAND, DELIVERY_RANGE, GUARANTEE_DAYS, GUARANTEE_NAME } from "~/lib/lp-config";

import { Icon } from "./BuyBox";
import type { LpImage } from "./product";

const ZONES = [
  { swatch: "#E8D9CE", name: "Waist & tummy", text: "Light compression that evens out your shape" },
  { swatch: "#E3C29E", name: "Bust", text: "Molded cups that lift without wires" },
  { swatch: "#B9825F", name: "Thighs", text: "Mid-thigh legs that stop chafing" },
  { swatch: "#5B3B31", name: "Back & sides", text: "Seamless knit with no side seams" },
];

const CALLOUTS = ["Seamless fit", "Breathable fabric", "All-day comfort", GUARANTEE_NAME];

const Check = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#111" />
    <path d="M7 12.5l3.2 3L17 9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * "Light compression, right where it counts": where the bodysuit works, plus a product photo
 * with callouts. Photo: product metafield custom.lp_compression_image (one file);
 * until it's uploaded the slot shows the image prompt.
 */
export function Compression({ image }: { image: LpImage | null }) {
  return (
    <section className="section section--tint comp" aria-labelledby="h-comp">
      <div className="wrap grid">
        <div className="comp-copy">
          <p className="comp-kicker">Where it works</p>
          <h2 className="display h-l comp-title" id="h-comp">
            Light compression,
            <br />
            right where it counts.
          </h2>
          <p className="comp-sub">Firm enough to smooth, gentle enough to wear all day.</p>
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
                alt={image.altText ?? "Mid-Thigh Bodysuit"}
                width={900}
                height={1100}
                loading="lazy"
              />
            ) : (
              <div className="prompt">
                <b>Image prompt</b>
                <p>
                  Cut-out product shot of the Cocoa Mid-Thigh Bodysuit, three-quarter front view, on a plain light grey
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
  { icon: "return", title: GUARANTEE_NAME, text: `Wrong size? Swap it free, even if you've tried it on. Changed your mind? Money back within ${GUARANTEE_DAYS} days.` },
  {
    icon: "clock",
    title: "Fast delivery",
    text: `Arrives in ${DELIVERY_RANGE}, with a tracking link emailed the moment it ships.`,
  },
  { icon: "truck", title: "Clear shipping costs", text: "The shipping cost is shown at checkout before you pay." },
  { icon: "card", title: "Secure checkout", text: "Pay safely through our encrypted checkout." },
  { icon: "chat", title: "Real help", text: `Questions about fit? Email ${BRAND.email} and a real person will reply.` },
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
