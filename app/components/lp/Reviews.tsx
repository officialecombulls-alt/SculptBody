import { useEffect, useState } from "react";

import { shopifyImageUrl } from "~/lib/image";
import { REVIEW_COUNT_TOTAL, SHOW_REVIEWS, TEST_RATING } from "~/lib/lp-config";
import { type LpCopy, useCopy } from "~/lib/lp-copy";

import { Stars } from "./BuyBox";
import type { LpImage } from "./product";

export type Review = {
  id: string;
  name: string;
  rating: number;
  title: string | null;
  body: string;
  location: string | null;
  date: string | null;
  photo: LpImage | null;
  verified: boolean;
  /** 1 too small · 3 true to size · 5 too large (review field `size_fit`). */
  sizeFit: number | null;
  /** 1 light … 5 high (review field `compression`). */
  compression: number | null;
  age: string | null;
  /** Label of the referenced Size entry (review field `size_purchased`). */
  sizePurchased: string | null;
};

/** TEST_RATING (pre-launch only) replaces the real rating while it is set. */
export function reviewSummary(reviews: Review[]) {
  if (!SHOW_REVIEWS) return null;
  if (TEST_RATING) return TEST_RATING;
  if (!reviews.length) return null;
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const count = Math.max(REVIEW_COUNT_TOTAL ?? 0, reviews.length);
  return { average: Math.round(average * 10) / 10, count };
}

/** "10 months ago", "1 year ago". */
function timeAgo(t: LpCopy["reviews"], value: string | null) {
  if (!value) return null;
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return null;
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
  if (days < 1) return t.today;
  if (days < 30) return t.ago(days, "day");
  if (days < 365) return t.ago(Math.floor(days / 30), "month");
  return t.ago(Math.floor(days / 365), "year");
}

function average(values: Array<number | null>) {
  const known = values.filter((value): value is number => value != null);
  return known.length ? known.reduce((sum, value) => sum + value, 0) / known.length : null;
}

/**
 * A 1–5 scale: five ticks, a ring at the value. "fit" fills from the middle
 * (true to size) towards the value; "level" fills from the left.
 */
function Scale({ label, value, kind }: { label: string; value: number; kind: "fit" | "level" }) {
  const { reviews: t, decimal } = useCopy();
  const at = ((value - 1) / 4) * 100;
  const from = kind === "fit" ? Math.min(50, at) : 0;
  const to = kind === "fit" ? Math.max(50, at) : at;
  const ends = kind === "fit" ? t.fitEnds : t.levelEnds;
  const text =
    kind === "fit"
      ? value < 2.5
        ? t.runsSmall
        : value > 3.5
          ? t.runsLarge
          : t.trueToSize
      : t.ofFive(decimal(value));
  return (
    <div className="rscale" role="img" aria-label={`${label}: ${text}`}>
      <p className="rscale-label">{label}</p>
      <div className="rscale-track">
        {[0, 25, 50, 75, 100].map((tick) => (
          <i key={tick} className="rscale-tick" style={{ left: `${tick}%` }} />
        ))}
        <i className="rscale-fill" style={{ left: `${from}%`, width: `${to - from}%` }} />
        <i className="rscale-dot" style={{ left: `${at}%` }} />
      </div>
      <div className={`rscale-ends rscale-ends--${ends.length}`}>
        {ends.map((end) => (
          <span key={end}>{end}</span>
        ))}
      </div>
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

const PAGE = 5;

type Vote = "up" | "down";
const VOTES_KEY = "sculptbody:review-votes";

/**
 * "Was this helpful?" votes, kept in this browser's localStorage (one vote per
 * review; clicking the same button again takes it back). Counts are this
 * visitor's own, as there is no shared store behind them.
 */
function useHelpfulVotes() {
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(VOTES_KEY) ?? "{}");
      if (saved && typeof saved === "object") setVotes(saved as Record<string, Vote>);
    } catch {
      // Storage unavailable or corrupt: start empty.
    }
  }, []);
  const vote = (id: string, choice: Vote) =>
    setVotes((current) => {
      const next = { ...current };
      if (next[id] === choice) delete next[id];
      else next[id] = choice;
      try {
        window.localStorage.setItem(VOTES_KEY, JSON.stringify(next));
      } catch {
        // Private mode or full storage: the vote still shows for this visit.
      }
      return next;
    });
  return [votes, vote] as const;
}

function Thumb({ down }: { down?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={down ? { transform: "scaleY(-1)" } : undefined}>
      <path
        fill="currentColor"
        d="M2 21h3V10H2v11zm20-9.5c0-1.1-.9-2-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 2 7.6 7.6c-.4.4-.6.9-.6 1.4V19c0 1.1.9 2 2 2h8.3c.8 0 1.5-.5 1.8-1.2l2.8-6.6c.1-.2.1-.5.1-.7v-1z"
      />
    </svg>
  );
}

function Helpful({ id, votes, onVote }: { id: string; votes: Record<string, Vote>; onVote: (id: string, choice: Vote) => void }) {
  const mine = votes[id];
  const { reviews: t } = useCopy();
  return (
    <div className="rev-helpful">
      <span>{t.helpful}</span>
      <button type="button" aria-pressed={mine === "up"} aria-label={t.yes} onClick={() => onVote(id, "up")}>
        <Thumb /> {mine === "up" ? 1 : 0}
      </button>
      <button type="button" aria-pressed={mine === "down"} aria-label={t.no} onClick={() => onVote(id, "down")}>
        <Thumb down /> {mine === "down" ? 1 : 0}
      </button>
    </div>
  );
}

/**
 * Reviews: summary (rating, average Size & Fit and Compression, review photos)
 * and a list with each reviewer's details. Real reviews only: "Reviews"
 * metaobject entries in Shopify admin; the section hides with none.
 */
export function Reviews({ reviews }: { reviews: Review[] }) {
  const [shown, setShown] = useState(PAGE);
  const [votes, vote] = useHelpfulVotes();
  const copy = useCopy();
  const t = copy.reviews;
  const summary = reviewSummary(reviews);
  if (!SHOW_REVIEWS || !summary) return null;
  const fit = average(reviews.map((review) => review.sizeFit));
  const compression = average(reviews.map((review) => review.compression));
  const photos = reviews.filter((review) => review.photo);

  return (
    <section className="section revs" id="reviews" aria-labelledby="h-reviews">
      <div className="wrap">
        <p className="eyebrow revs-eyebrow">{t.eyebrow}</p>
        <h2 id="h-reviews">{t.title}</h2>
        {t.translatedNote ? <p className="revs-note">{t.translatedNote}</p> : null}
        <div className="revs-top">
          <div className="revs-score">
            <strong>{copy.decimal(summary.average)}</strong>
            <span>
              <Stars value={summary.average} size={18} />
              <span className="revs-based">
                {t.based(summary.count.toLocaleString(copy.locale), summary.count)}
              </span>
            </span>
          </div>
          {fit != null ? <Scale label={t.sizeFit} value={fit} kind="fit" /> : null}
          {compression != null ? <Scale label={t.compression} value={compression} kind="level" /> : null}
        </div>
        {photos.length ? (
          <ul className="revs-photos">
            {photos.slice(0, 8).map((review) => (
              <li key={review.id}>
                <img
                  src={shopifyImageUrl(review.photo!.url, { width: 200, height: 200, crop: "center" })}
                  alt={review.photo!.altText || t.photoFrom(review.name)}
                  width={100}
                  height={100}
                  loading="lazy"
                />
              </li>
            ))}
          </ul>
        ) : null}

        <ol className="revs-list">
          {reviews.slice(0, shown).map((review) => {
            const when = timeAgo(t, review.date);
            const details = [
              [t.age, review.age],
              [t.sizePurchased, review.sizePurchased],
            ].filter((pair): pair is [string, string] => Boolean(pair[1]));
            return (
              <li className="rev" key={review.id}>
                <div className="rev-who">
                  <div className="rev-author">
                    <span className="rev-avatar" aria-hidden="true">
                      {initials(review.name)}
                    </span>
                    <span className="rev-name">
                      <strong>{review.name}</strong>
                      {review.verified ? (
                        <span className="rev-verified">
                          {t.verified}
                          <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="12" cy="12" r="11" fill="currentColor" />
                            <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      ) : null}
                    </span>
                  </div>
                  {details.length ? (
                    <dl className="rev-details">
                      {details.map(([label, value]) => (
                        <div key={label}>
                          <dt>{label}:</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
                <div className="rev-main">
                  <div className="rev-top">
                    <Stars value={review.rating} size={17} />
                    {when ? <span className="rev-date">{when}</span> : null}
                  </div>
                  {review.title ? <p className="rev-title">{review.title}</p> : null}
                  <p className="rev-body">{review.body}</p>
                  {review.sizeFit != null || review.compression != null ? (
                    <div className="rev-scales">
                      {review.sizeFit != null ? <Scale label={t.sizeFit} value={review.sizeFit} kind="fit" /> : null}
                      {review.compression != null ? (
                        <Scale label={t.compression} value={review.compression} kind="level" />
                      ) : null}
                    </div>
                  ) : null}
                  {review.photo ? (
                    <img
                      className="rev-photo"
                      src={shopifyImageUrl(review.photo.url, { width: 240, height: 240, crop: "center" })}
                      alt={review.photo.altText || t.photoFrom(review.name)}
                      width={120}
                      height={120}
                      loading="lazy"
                    />
                  ) : null}
                  <Helpful id={review.id} votes={votes} onVote={vote} />
                </div>
              </li>
            );
          })}
        </ol>

        {reviews.length > shown ? (
          <button className="revs-more" type="button" onClick={() => setShown((count) => count + PAGE)}>
            {t.more}
          </button>
        ) : null}
      </div>
    </section>
  );
}
