import {
  BRAND,
  COMPRESSION_LEVEL,
  DELIVERY_RANGE,
  FABRIC_COMPOSITION,
  GUARANTEE_DAYS,
  GUARANTEE_NAME,
  ORDERABLE_SIZES,
  SALE_NAME,
  SHIP_CUTOFF,
  SHOW_PLACEHOLDERS,
  UNAVAILABLE_SIZES,
} from "~/lib/lp-config";

import { CountdownText, useDeliveryDate, useSaleActive } from "./Countdown";
import { type BundleOffer, type ProductModel, type SizeChoice, findVariant, formatMoney, shadeLabel } from "./product";

export type Pick = { shade: string | null; size: string };

export type RatingSummary = { average: number; count: number } | null;

const Check = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

type BuyBoxProps = {
  title: string;
  rating: RatingSummary;
  model: ProductModel;
  shade: string | null;
  onShade: (shade: string) => void;
  offers: BundleOffer[];
  selected: BundleOffer | undefined;
  onSelect: (quantity: number) => void;
  picks: Pick[];
  /** Size-chart sizes offered in each bodysuit's size menu, mapped to variant sizes. */
  sizeChoices: SizeChoice[];
  onPickShade: (index: number, shade: string) => void;
  onPickSize: (index: number, size: string) => void;
  invalidPick: number | null;
  error: string | null;
  onBuy: () => void;
  /** False while any bodysuit in the bundle has no size: the button then reads "Choose your size". */
  sizesComplete: boolean;
  pending: boolean;
};

export function BuyBox(props: BuyBoxProps) {
  const { title, rating, model, shade, offers, selected, picks, invalidPick, error, pending } = props;
  const saleActive = useSaleActive();
  const deliveryDate = useDeliveryDate();
  const hasShades = model.shades.length > 0;
  const hasSizes = model.sizes.length > 0;

  return (
    <div className="buy">
      <div className="buy-head">
        <h1 className="display h-xl" id="pname">
          {title}
        </h1>
        {rating ? (
          <a className="rating" href="#reviews">
            <Stars value={rating.average} />
            <span className="rating-text">
              Rated {rating.average.toFixed(1)} from {rating.count.toLocaleString("en-US")} review
              {rating.count === 1 ? "" : "s"}
            </span>
          </a>
        ) : null}
      </div>

      {selected ? (
        <div className="price" aria-live="polite">
          <span className="price-now">{formatMoney(selected.total, selected.currencyCode)}</span>
          {selected.quantity > 1 ? (
            <span className="price-each">
              {selected.name}, {formatMoney(selected.each, selected.currencyCode)} each
            </span>
          ) : null}
          {selected.saving ? (
            <span className="price-save">
              Save {formatMoney(selected.saving, selected.currencyCode)} vs. buying singly
            </span>
          ) : null}
        </div>
      ) : null}

      {saleActive ? (
        <div className="timer">
          <span>{SALE_NAME} price ends in</span>
          <span className="timer-digits">
            <CountdownText />
          </span>
        </div>
      ) : null}

      <ul className="checks">
        <li>
          <Check />
          <span>Seamless under bodycon and jeans</span>
        </li>
        <li>
          <Check />
          <span>Built-in cups, no bra needed</span>
        </li>
        <li>
          <Check />
          <span>No thigh chafe</span>
        </li>
      </ul>

      {hasShades ? (
        <fieldset>
          <legend>
            Shade: <span>{shadeLabel(model, shade)}</span>
          </legend>
          <div className="shades">
            {model.shades.map((option) => (
              <label className="shade" key={option.name}>
                <input
                  type="radio"
                  name="shade"
                  value={option.name}
                  checked={option.name === shade}
                  onChange={() => props.onShade(option.name)}
                />
                <span className="dot" style={{ background: option.hex }} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <fieldset>
        <legend>
          Choose your bundle <span>(mix any shades and sizes)</span>
        </legend>
        <div className="tiers">
          {offers.map((offer) => {
            const on = offer.quantity === selected?.quantity;
            return (
              <div className={`tier-wrap${on ? " is-on" : ""}`} key={offer.quantity}>
                <label className="tier">
                  <input
                    type="radio"
                    name="tier"
                    value={offer.quantity}
                    checked={on}
                    onChange={() => props.onSelect(offer.quantity)}
                  />
                  <span className="radio" aria-hidden="true" />
                  {offer.tag ? <span className="tier-tag">{offer.tag}</span> : null}
                  <span style={{ display: "grid", gap: 2 }}>
                    <span className="tier-name">{offer.name}</span>
                    <span className="tier-sub">
                      {formatMoney(offer.each, offer.currencyCode)}
                      {offer.quantity > 1 ? " each" : ""}
                      {offer.saving ? (
                        <span className="tier-off">Save {formatMoney(offer.saving, offer.currencyCode)}</span>
                      ) : null}
                    </span>
                  </span>
                  <span className="tier-price">
                    <span className="tier-total">{formatMoney(offer.total, offer.currencyCode)}</span>
                  </span>
                </label>
                {on && (hasShades || hasSizes) ? (
                  <div className="picks">
                    {picks.slice(0, offer.quantity).map((pick, index) => (
                      <div className="pick" key={index}>
                        <span className="pick-label">Bodysuit {index + 1}</span>
                        {hasShades ? (
                          <fieldset className="mini-shades">
                            <legend className="sr-only">Shade for bodysuit {index + 1}</legend>
                            {model.shades.map((option) => (
                              <label className="mini" title={option.label} key={option.name}>
                                <input
                                  type="radio"
                                  name={`pick${index}`}
                                  value={option.name}
                                  aria-label={option.label}
                                  checked={pick.shade === option.name}
                                  onChange={() => props.onPickShade(index, option.name)}
                                />
                                <span style={{ background: option.hex }} />
                              </label>
                            ))}
                          </fieldset>
                        ) : (
                          <span />
                        )}
                        {hasSizes ? (
                          <>
                            <label className="sr-only" htmlFor={`size${index}`}>
                              Size for bodysuit {index + 1}
                            </label>
                            <select
                              className="size-select"
                              id={`size${index}`}
                              value={pick.size}
                              aria-invalid={invalidPick === index ? true : undefined}
                              onChange={(event) => props.onPickSize(index, event.target.value)}
                            >
                              <option value="">Select size</option>
                              {props.sizeChoices.map((choice) => {
                                const variant = choice.variantSize
                                  ? findVariant(model, pick.shade, choice.variantSize)
                                  : undefined;
                                const note = !choice.variantSize
                                  ? " (not available)"
                                  : !variant?.availableForSale
                                    ? " (sold out)"
                                    : "";
                                return (
                                  <option key={choice.label} value={choice.label} disabled={Boolean(note)}>
                                    {choice.label}
                                    {note}
                                  </option>
                                );
                              })}
                            </select>
                          </>
                        ) : null}
                      </div>
                    ))}
                    {hasSizes ? (
                      <a className="size-help" href="#size">
                        Not sure of your size? Try the fit finder
                      </a>
                    ) : null}
                    {hasSizes && (FABRIC_COMPOSITION || COMPRESSION_LEVEL || SHOW_PLACEHOLDERS) ? <FitFacts /> : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </fieldset>

      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}

      {/* Stays clickable while sizes are missing (aria-disabled, not disabled), so a tap
          scrolls to the first empty size menu instead of doing nothing. */}
      <button
        className={`btn btn--block${props.sizesComplete ? "" : " is-incomplete"}`}
        type="button"
        id="atc"
        onClick={props.onBuy}
        disabled={pending || !selected}
        aria-disabled={!props.sizesComplete || undefined}
      >
        {pending
          ? "Going to checkout…"
          : !props.sizesComplete
            ? "Choose your size"
            : `Buy now${selected ? ` · ${formatMoney(selected.total, selected.currencyCode)}` : ""}`}
      </button>

      <div className="ship-box">
        <Icon name="truck" size={26} />
        <p>
          <b>Delivered in {DELIVERY_RANGE}, with tracking</b>
          <br />
          Order today and it should arrive <u>{deliveryDate ?? `in ${DELIVERY_RANGE}`}</u>. We email your tracking link as soon as it
          ships.
          {SHIP_CUTOFF ? (
            <>
              <br />
              Order by {SHIP_CUTOFF.time} {SHIP_CUTOFF.zone}, {SHIP_CUTOFF.days}, and it ships the same day.
            </>
          ) : null}
        </p>
      </div>

      <div className="fit-promise">
        <GuaranteeBadge />
        <div>
          <p className="fit-promise__title">The Fit Guarantee</p>
          <p>
            Buying shapewear online shouldn't be a gamble. If your size isn't right, we'll exchange it for free within{" "}
            {GUARANTEE_DAYS} days of delivery, even if you've tried it on.
          </p>
        </div>
      </div>

      <div className="info-acc">
        <details>
          <summary>
            Description
            <span className="chev" aria-hidden="true" />
          </summary>
          <div className="info-body">
            <p>
              <strong>Smooth lines, bra built in, no chafe.</strong>
            </p>
            <ul>
              <li>Smooths your waist, tummy and thighs under fitted clothes</li>
              <li>Built-in molded cups and wide straps, so no bra is needed</li>
              <li>Mid-thigh legs that stop your thighs rubbing</li>
              <li>Medium compression you can wear all day</li>
            </ul>
          </div>
        </details>
        <details>
          <summary>
            Size &amp; Fit
            <span className="chev" aria-hidden="true" />
          </summary>
          <div className="info-body">
            <ul>
              {ORDERABLE_SIZES.map((row) => (
                <li key={row.size}>
                  {row.size} (US {row.us}): bust {row.bust[0]}–{row.bust[1]} in, waist {row.waist[0]}–{row.waist[1]} in, hip{" "}
                  {row.hip[0]}–{row.hip[1]} in
                </li>
              ))}
            </ul>
            <p>
              {UNAVAILABLE_SIZES.length
                ? `${UNAVAILABLE_SIZES.map((row) => row.size).join(" and ")} ${UNAVAILABLE_SIZES.length === 1 ? "isn't" : "aren't"} available yet. `
                : ""}
              These are body measurements, not garment sizes. Between two sizes? Choose the size for your larger
              measurement, or one size up for extra comfort.{" "}
              <a href="#size">See the full size guide</a>.
            </p>
          </div>
        </details>
        <details>
          <summary>
            Details
            <span className="chev" aria-hidden="true" />
          </summary>
          <div className="info-body">
            <ul>
              <li>Soft, breathable seamless stretch knit</li>
              <li>Medium compression (3 of 5) through the waist and tummy</li>
              <li>Molded cups without wires, wide straps</li>
              <li>Mid-thigh legs knit to lie flat</li>
              <li>Rear closure for easy bathroom breaks</li>
              <li>Shades: {model.shades.map((option) => option.label).join(", ") || "see above"}</li>
            </ul>
          </div>
        </details>
        <details>
          <summary>
            Care
            <span className="chev" aria-hidden="true" />
          </summary>
          <div className="info-body">
            <ul>
              <li>Hand wash cold</li>
              <li>Lay flat to dry</li>
              <li>No tumble dryer: heat wears out the stretch</li>
            </ul>
          </div>
        </details>
        <details>
          <summary>
            Shipping &amp; Returns
            <span className="chev" aria-hidden="true" />
          </summary>
          <div className="info-body">
            <ul>
              <li>Shipping cost shown at checkout, with tracking by email</li>
              <li>Estimated delivery in {DELIVERY_RANGE}</li>
              <li>{GUARANTEE_NAME}: {GUARANTEE_DAYS} days from delivery</li>
              <li>Wrong size? Free size exchange, even if you've tried it on (subject to stock)</li>
              <li>Money back on items returned unworn and unwashed, in original packaging with tags</li>
              <li>Damaged or wrong item? Email us within 24–48 hours of delivery with photos</li>
            </ul>
            <p>
              Read the full <a href="/policies/refund-policy">refund policy</a> or email{" "}
              <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.
            </p>
          </div>
        </details>
      </div>
    </div>
  );
}

/** Green stars filled to a 0–5 rating (Pear / Judge.me style). */
/** Round "free swap / 30 days / guarantee" seal for the Fit Guarantee box. */
function GuaranteeBadge() {
  const points = Array.from({ length: 48 }, (_, i) => {
    const angle = (i / 48) * Math.PI * 2;
    const radius = i % 2 ? 44 : 48;
    return `${(50 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg className="fit-promise__badge" viewBox="0 0 100 100" width="88" height="88" aria-hidden="true">
      <defs>
        <path id="badge-top" d="M 18 50 A 32 32 0 0 1 82 50" />
        <path id="badge-bottom" d="M 14 50 A 36 36 0 0 0 86 50" />
      </defs>
      <polygon points={points} fill="currentColor" />
      <circle cx="50" cy="50" r="22" fill="none" stroke="#fff" strokeWidth="1.2" />
      <text fill="#fff" fontSize="8" fontWeight="600" letterSpacing="1.4" textAnchor="middle">
        <textPath href="#badge-top" startOffset="50%">FREE SWAP</textPath>
      </text>
      <text fill="#fff" fontSize="8" fontWeight="600" letterSpacing="1.4" textAnchor="middle">
        <textPath href="#badge-bottom" startOffset="50%">GUARANTEE</textPath>
      </text>
      <text x="50" y="54" fill="#fff" fontSize="17" fontWeight="600" textAnchor="middle">
        {GUARANTEE_DAYS}
      </text>
      <text x="50" y="63" fill="#fff" fontSize="5.5" letterSpacing="1" textAnchor="middle">
        DAYS
      </text>
    </svg>
  );
}

/** Fabric and compression, shown under the size menus once set in lp-config. */
function FitFacts() {
  const compression = COMPRESSION_LEVEL;
  return (
    <dl className="fit-facts">
      {FABRIC_COMPOSITION ? (
        <div>
          <dt>Fabric</dt>
          <dd>{FABRIC_COMPOSITION}</dd>
        </div>
      ) : SHOW_PLACEHOLDERS ? (
        <div>
          <dt>Fabric</dt>
          <dd className="fact-placeholder">[e.g. 78% nylon, 22% spandex]</dd>
        </div>
      ) : null}
      {compression ? (
        <div>
          <dt>Compression</dt>
          <dd>
            <span className="comp-scale" role="img" aria-label={`${compression.level} of ${compression.of}`}>
              {Array.from({ length: compression.of }, (_, i) => (
                <i key={i} className={i < compression.level ? "on" : undefined} />
              ))}
            </span>
            {compression.level} of {compression.of}, {compression.label}
          </dd>
        </div>
      ) : SHOW_PLACEHOLDERS ? (
        <div>
          <dt>Compression</dt>
          <dd className="fact-placeholder">[level out of 5, e.g. 2 of 5, Light]</dd>
        </div>
      ) : null}
    </dl>
  );
}

export function Stars({ value, size = 15 }: { value: number; size?: number }) {
  return (
    <span className="stars" style={{ fontSize: size }} role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span aria-hidden="true">★★★★★</span>
      <span className="stars-on" aria-hidden="true" style={{ width: `${(value / 5) * 100}%` }}>
        ★★★★★
      </span>
    </span>
  );
}

const ICONS: Record<string, React.ReactNode> = {
  truck: (
    <>
      <path d="M3 7h11v9H3z" />
      <path d="M14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  star: <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" />,
  card: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  return: (
    <>
      <path d="M4 12a8 8 0 1 0 3-6.2" />
      <path d="M4 4v4h4" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="8.5" r="1.5" />
    </>
  ),
  home: (
    <>
      <path d="M4 11l8-7 8 7v9H4z" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
};

export function Icon({ name, size = 22 }: { name: keyof typeof ICONS | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
