import { useEffect, useRef, useState } from "react";

import { REVIEW_VIDEOS } from "~/lib/lp-config";

/**
 * Video reviews: a swipeable row of 9:16 videos. Each loops muted while on
 * screen; clicking one plays it with sound and pauses the others; clicking the
 * playing one pauses it. Before loading, each shows its first frame (`#t=0.1`).
 */
export function VideoReviews() {
  const rail = useRef<HTMLUListElement>(null);
  const videos = useRef<Array<HTMLVideoElement | null>>([]);
  const [active, setActive] = useState<number | null>(null);
  const activeRef = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });

  // Muted previews play only while visible, until the shopper picks a video.
  useEffect(() => {
    if (active !== null) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) void video.play().catch(() => {});
          else video.pause();
        }
      },
      { threshold: 0.4 },
    );
    videos.current.forEach((video) => video && observer.observe(video));
    return () => observer.disconnect();
  }, [active]);

  const choose = (index: number) => {
    const video = videos.current[index];
    if (!video) return;
    if (active === index && !video.paused) {
      video.pause();
      setPaused(true);
      return;
    }
    videos.current.forEach((other, i) => {
      if (other && i !== index) {
        other.pause();
        other.muted = true;
      }
    });
    video.muted = false;
    void video.play().catch(() => {});
    activeRef.current = index;
    setActive(index);
    setPaused(false);
  };

  const updateEdges = () => {
    const el = rail.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };

  const scrollBy = (direction: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: direction * ((card?.clientWidth ?? 260) + 16) * 2, behavior: "smooth" });
  };

  if (!REVIEW_VIDEOS.length) return null;
  return (
    <section className="section vreviews" aria-labelledby="h-vreviews">
      <div className="wrap">
        <div className="vreviews-head">
          <div>
            <p className="eyebrow">See it on</p>
            <h2 className="display h-l" id="h-vreviews">
              See how it moves with you
            </h2>
          </div>
          <div className="vreviews-arrows">
            <button type="button" aria-label="Previous videos" disabled={edges.start} onClick={() => scrollBy(-1)}>
              ‹
            </button>
            <button type="button" aria-label="Next videos" disabled={edges.end} onClick={() => scrollBy(1)}>
              ›
            </button>
          </div>
        </div>
      </div>
      <ul className="vreviews-rail" ref={rail} onScroll={updateEdges}>
        {REVIEW_VIDEOS.map((src, index) => {
          const playing = active === index && !paused;
          return (
            <li key={src}>
              <button
                type="button"
                className={`vreview${playing ? " is-playing" : ""}`}
                aria-label={playing ? `Pause video ${index + 1}` : `Play video ${index + 1} with sound`}
                onClick={() => choose(index)}
              >
                <video
                  ref={(el) => {
                    videos.current[index] = el;
                  }}
                  src={`${src}#t=0.1`}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  width={1080}
                  height={1920}
                  onPause={() => activeRef.current === index && setPaused(true)}
                  onPlay={() => activeRef.current === index && setPaused(false)}
                />
                <span className="vreview-icon" aria-hidden="true">
                  {playing ? "❚❚" : active === index ? "▶" : "🔇"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
