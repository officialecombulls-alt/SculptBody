import { ON_BODY_GALLERY, PRODUCT_VIDEO, SHOW_PLACEHOLDERS, WEAR_UNDER_GALLERY } from "~/lib/lp-config";

type Photo = { src: string; alt: string; caption: string };

/** Dashed box standing in for missing media, saying what goes there and its size. */
function Placeholder({ ratio, title, spec }: { ratio: string; title: string; spec: string }) {
  return (
    <div className="media-placeholder" style={{ aspectRatio: ratio }}>
      <p>
        <strong>{title}</strong>
        <br />
        {spec}
      </p>
    </div>
  );
}

function PhotoGrid({ photos, slots }: { photos: Photo[]; slots: string[] }) {
  return (
    <ul className="wear-grid">
      {photos.length
        ? photos.map((item) => (
            <li key={item.src}>
              <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
              <p>{item.caption}</p>
            </li>
          ))
        : slots.map((slot) => (
            <li key={slot}>
              <Placeholder ratio="4 / 5" title={slot} spec="Photo, 4:5 portrait, 1200 × 1500 px, JPG or WebP" />
              <p>{slot}</p>
            </li>
          ))}
    </ul>
  );
}

/** Product video; shows a sized placeholder in preview while PRODUCT_VIDEO is unset. */
export function ProductVideo() {
  if (!PRODUCT_VIDEO && !SHOW_PLACEHOLDERS) return null;
  return (
    <section className="section media-section" aria-labelledby="h-video">
      <div className="wrap">
        <p className="eyebrow">See it on</p>
        <h2 className="display h-l" id="h-video">
          See how it moves with you
        </h2>
        {PRODUCT_VIDEO ? (
          <video className="product-video" src={PRODUCT_VIDEO.src} poster={PRODUCT_VIDEO.poster} controls playsInline muted preload="metadata" />
        ) : (
          <div className="product-video">
            <Placeholder
              ratio="16 / 9"
              title="Product video"
              spec="16:9 landscape, 1920 × 1080 px, MP4, 15–30 seconds, under 20 MB, plus a 1920 × 1080 cover image"
            />
          </div>
        )}
      </div>
    </section>
  );
}

/** On-body photos in every shade on different body sizes. */
export function OnBody() {
  if (!ON_BODY_GALLERY.length && !SHOW_PLACEHOLDERS) return null;
  const slots = ["Cocoa", "Black", "Nude"].flatMap((shade) =>
    ["size S model", "size L model", "size 2XL model"].map((body) => `${shade} on a ${body}`),
  );
  return (
    <section className="section media-section" aria-labelledby="h-onbody">
      <div className="wrap">
        <p className="eyebrow">Real bodies, every shade</p>
        <h2 className="display h-l" id="h-onbody">
          See it on different body sizes
        </h2>
        <PhotoGrid photos={ON_BODY_GALLERY} slots={slots} />
      </div>
    </section>
  );
}

/** "Wear it under" gallery. */
export function WearItUnder() {
  if (!WEAR_UNDER_GALLERY.length && !SHOW_PLACEHOLDERS) return null;
  return (
    <section className="section media-section" aria-labelledby="h-wear">
      <div className="wrap">
        <p className="eyebrow">Wear it under</p>
        <h2 className="display h-l" id="h-wear">
          Invisible under everything you wear
        </h2>
        <PhotoGrid photos={WEAR_UNDER_GALLERY} slots={["Under a wedding dress", "Under office trousers", "Under gym leggings"]} />
      </div>
    </section>
  );
}
