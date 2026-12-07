import { PRODUCT_VIDEO, WEAR_UNDER_GALLERY } from "~/lib/lp-config";

/** Product video; renders nothing until PRODUCT_VIDEO is set in lp-config. */
export function ProductVideo() {
  if (!PRODUCT_VIDEO) return null;
  return (
    <section className="section media-section" aria-labelledby="h-video">
      <div className="wrap">
        <p className="eyebrow">See it on</p>
        <h2 className="display h-l" id="h-video">
          See how it moves with you
        </h2>
        <video className="product-video" src={PRODUCT_VIDEO.src} poster={PRODUCT_VIDEO.poster} controls playsInline muted preload="metadata" />
      </div>
    </section>
  );
}

/** "Wear it under" gallery; renders nothing until WEAR_UNDER_GALLERY has photos. */
export function WearItUnder() {
  if (!WEAR_UNDER_GALLERY.length) return null;
  return (
    <section className="section media-section" aria-labelledby="h-wear">
      <div className="wrap">
        <p className="eyebrow">Wear it under</p>
        <h2 className="display h-l" id="h-wear">
          Invisible under everything you wear
        </h2>
        <ul className="wear-grid">
          {WEAR_UNDER_GALLERY.map((item) => (
            <li key={item.src}>
              <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
              <p>{item.caption}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
