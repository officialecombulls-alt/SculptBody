import { useCallback, useEffect, useRef, useState } from "react";

import { shopifyImageUrl } from "~/lib/image";
import { useCopy } from "~/lib/lp-copy";

import { type LpImage, type Shade, sameImage } from "./product";

const STAGE_WIDTHS = [400, 600, 800, 1000, 1200, 1500];

function srcSet(image: LpImage, widths: number[]) {
  const usable = image.width ? widths.filter((width) => width <= image.width!) : widths;
  const list = usable.length ? usable : widths.slice(0, 1);
  return list.map((width) => `${shopifyImageUrl(image.url, { width })} ${width}w`).join(", ");
}

/**
 * Product photos from Shopify (admin order). The stage swipes on phones and is
 * tinted with the selected shade; picking a shade jumps to that shade's photo.
 */
export function HeroGallery({
  images,
  shade,
  title,
  showShadeFirst = false,
}: {
  images: LpImage[];
  shade: Shade | undefined;
  title: string;
  /** Open on the shade's photo instead of the first photo (a shade linked from the home page). */
  showShadeFirst?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { gallery: t } = useCopy();

  const goTo = useCallback((index: number, smooth = true) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: index * track.clientWidth, behavior: smooth && !reduce ? "smooth" : "auto" });
    setActive(index);
  }, []);

  // The page opens on the first gallery photo; only a shade the customer picks
  // afterwards jumps to that shade's photo.
  const shadeImageUrl = shade?.image?.url;
  const lastShadeUrl = useRef(showShadeFirst ? undefined : shadeImageUrl);
  useEffect(() => {
    if (!shadeImageUrl || shadeImageUrl === lastShadeUrl.current) return;
    // The first jump (a linked shade on load) is instant; later ones slide.
    const smooth = lastShadeUrl.current !== undefined;
    lastShadeUrl.current = shadeImageUrl;
    const index = images.findIndex((image) => sameImage(image.url, shadeImageUrl));
    if (index >= 0) goTo(index, smooth);
  }, [shadeImageUrl, images, goTo]);

  // Keep the active thumbnail in view in the scrolling thumbnail row.
  useEffect(() => {
    // Scroll only the thumbnail row itself; scrollIntoView would move the page.
    const row = thumbsRef.current;
    const thumb = row?.children[active] as HTMLElement | undefined;
    if (!row || !thumb) return;
    if (row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: thumb.offsetLeft - (row.clientWidth - thumb.offsetWidth) / 2 });
    } else if (row.scrollHeight > row.clientHeight) {
      row.scrollTo({ top: thumb.offsetTop - (row.clientHeight - thumb.offsetHeight) / 2 });
    }
  }, [active]);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (index !== active) setActive(index);
  };

  if (!images.length) return <div className="gallery"><div className="stage" /></div>;

  const activeIsShade = Boolean(shadeImageUrl && images[active] && sameImage(images[active].url, shadeImageUrl));

  return (
    <div className="gallery">
      <div className="thumbs" ref={thumbsRef} role="group" aria-label={t.images}>
        {images.map((image, index) => (
          <button
            key={image.url}
            className="thumb"
            type="button"
            aria-current={index === active}
            aria-label={t.show(index + 1, images.length)}
            style={{ background: shade?.stage }}
            onClick={() => goTo(index)}
          >
            <img
              src={shopifyImageUrl(image.url, { width: 168, height: 168, crop: "center" })}
              alt=""
              width={84}
              height={84}
              loading={index < 6 ? "eager" : "lazy"}
            />
          </button>
        ))}
      </div>
      <div className="stage" style={{ background: shade?.stage }}>
        <div
          className="g-track"
          ref={trackRef}
          onScroll={onScroll}
          role="region"
          aria-roledescription="carousel"
          aria-label={t.photos(title)}
        >
          {images.map((image, index) => (
            <div className="g-slide" key={image.url} aria-hidden={index !== active}>
              <img
                src={shopifyImageUrl(image.url, { width: 800 })}
                srcSet={srcSet(image, STAGE_WIDTHS)}
                sizes="(max-width: 960px) 100vw, 640px"
                alt={image.altText || (index === 0 ? title : t.photo(title, index + 1))}
                width={image.width ?? 900}
                height={image.height ?? 900}
                loading={index < 2 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
                decoding={index === 0 ? "sync" : "async"}
              />
            </div>
          ))}
        </div>
        {activeIsShade && shade ? <span className="stage-tag">{shade.label}</span> : null}
      </div>
    </div>
  );
}
