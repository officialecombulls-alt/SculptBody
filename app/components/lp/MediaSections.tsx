import { useEffect, useRef, useState } from "react";

import { REVIEW_VIDEOS } from "~/lib/lp-config";

/** Speaker with a slash (muted). */
function MuteIcon() {
  return (
    <svg viewBox="0 0 48 48" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.5 13.3c-.8 0-1.5.7-1.5 1.5v18.4c0 .8.7 1.5 1.5 1.5h8.7l12.9 12.9c.9.9 2.5.3 2.5-1v-9.8c0-.4-.2-.8-.4-1.1l-22-22c-.3-.3-.7-.4-1.1-.4h-.6zm46.8 31.4-5.5-5.5C44.9 36.6 48 31.4 48 24c0-11.4-7.2-17.4-7.2-17.4-.6-.6-1.6-.6-2.2 0L37.2 8c-.6.6-.6 1.6 0 2.2 0 0 5.7 5 5.7 13.8 0 5.4-2.1 9.3-3.8 11.6L35.5 32c1.1-1.7 2.3-4.4 2.3-8 0-6.8-4.1-10.3-4.1-10.3-.6-.6-1.6-.6-2.2 0l-1.4 1.4c-.6.6-.6 1.6 0 2.2 0 0 2.6 2 2.6 6.7 0 1.8-.4 3.2-.9 4.3L25.5 22V1.4c0-1.3-1.6-1.9-2.5-1L13.5 10 3.3-.3c-.6-.6-1.5-.6-2.1 0L-.2 1.1c-.6.6-.6 1.5 0 2.1L4 7.6l26.8 26.8 13.9 13.9c.6.6 1.5.6 2.1 0l1.4-1.4c.7-.6.7-1.6.1-2.2z"
      />
    </svg>
  );
}

/** Rounded play triangle. */
function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true">
      <path d="M6.986 22.073a3.97 3.97 0 0 1-1.99-.54 3.938 3.938 0 0 1-1.99-3.445V5.912a3.94 3.94 0 0 1 1.99-3.445 3.937 3.937 0 0 1 3.98-.001L19.52 8.554c1.246.72 1.99 2.008 1.99 3.446s-.744 2.727-1.99 3.446L8.976 21.534a3.97 3.97 0 0 1-1.99.54Z" />
    </svg>
  );
}

/**
 * Video reviews: a swipeable row of 9:16 videos that loop muted while on screen.
 * Clicking one plays it from the start with sound; only the video that was
 * playing with sound before is paused, the muted previews keep looping.
 * Clicking the playing video pauses it. A paused video shows a play button.
 */
export function VideoReviews() {
  const rail = useRef<HTMLUListElement>(null);
  const videos = useRef<Array<HTMLVideoElement | null>>([]);
  // The video with sound, and the videos the shopper has stopped (left paused).
  const [active, setActive] = useState<number | null>(null);
  const [stopped, setStopped] = useState<number[]>([]);
  const held = useRef({ active: null as number | null, stopped: [] as number[] });
  held.current = { active, stopped };
  const [edges, setEdges] = useState({ start: true, end: false });

  // Muted previews play while visible; videos the shopper chose are left alone.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement;
          const index = videos.current.indexOf(video);
          const { active: current, stopped: halted } = held.current;
          if (halted.includes(index)) continue;
          if (entry.isIntersecting) void video.play().catch(() => {});
          else if (index !== current) video.pause();
        }
      },
      { threshold: 0.4 },
    );
    videos.current.forEach((video) => video && observer.observe(video));
    return () => observer.disconnect();
  }, []);

  const choose = (index: number) => {
    const video = videos.current[index];
    if (!video) return;
    if (active === index) {
      // Pause the playing video, or resume it with sound.
      if (video.paused) {
        void video.play().catch(() => {});
        setStopped((list) => list.filter((i) => i !== index));
      } else {
        video.pause();
        setStopped((list) => [...list.filter((i) => i !== index), index]);
      }
      return;
    }
    const previous = active !== null ? videos.current[active] : null;
    if (previous) {
      previous.pause();
      previous.muted = true;
    }
    video.muted = false;
    if (!stopped.includes(index)) video.currentTime = 0;
    void video.play().catch(() => {});
    setStopped((list) => [...list.filter((i) => i !== index && i !== active), ...(active !== null ? [active] : [])]);
    setActive(index);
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
            <p className="eyebrow">Video reviews</p>
            <h2 className="display h-l" id="h-vreviews">
              See it on real customers
            </h2>
            <p className="vreviews-sub">Unfiltered try-ons from women who wear it. Tap a video to hear what they think.</p>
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
          const isStopped = stopped.includes(index);
          const withSound = active === index && !isStopped;
          return (
            <li key={src}>
              <button
                type="button"
                className="vreview"
                aria-label={withSound ? `Pause video review ${index + 1}` : `Play video review ${index + 1} with sound`}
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
                />
                {isStopped ? (
                  <span className="vreview-play" aria-hidden="true">
                    <PlayIcon />
                  </span>
                ) : !withSound ? (
                  <span className="vreview-mute" aria-hidden="true">
                    <MuteIcon />
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
