import { useState } from "react";

import { shopifyImageUrl } from "~/lib/image";
import { REVIEW_COUNT_TOTAL, SHOW_REVIEWS, TEST_RATING } from "~/lib/lp-config";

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
  dressSize: string | null;
  age: string | null;
  bodyType: string | null;
  height: string | null;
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
function timeAgo(value: string | null) {
  if (!value) return null;
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return null;
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
  const unit = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"} ago`;
  if (days < 1) return "Today";
  if (days < 30) return unit(days, "day");
  if (days < 365) return unit(Math.floor(days / 30), "month");
  return unit(Math.floor(days / 365), "year");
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
  const at = ((value - 1) / 4) * 100;
  const from = kind === "fit" ? Math.min(50, at) : 0;
  const to = kind === "fit" ? Math.max(50, at) : at;
  const ends = kind === "fit" ? ["Too small", "True to size", "Too large"] : ["Light", "High"];
  const text =
    kind === "fit"
      ? value < 2.5
        ? "runs small"
        : value > 3.5
          ? "runs large"
          : "true to size"
      : `${value.toFixed(1)} of 5`;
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

/**
 * Reviews: summary (rating, average Size & Fit and Compression, review photos)
 * and a list with each reviewer's details. Real reviews only: "Reviews"
 * metaobject entries in Shopify admin; the section hides with none.
 */
export function Reviews({ reviews }: { reviews: Review[] }) {
  const [shown, setShown] = useState(PAGE);
  const summary = reviewSummary(reviews);
  if (!SHOW_REVIEWS || !summary) return null;
  const fit = average(reviews.map((review) => review.sizeFit));
  const compression = average(reviews.map((review) => review.compression));
  const photos = reviews.filter((review) => review.photo);

  return (
    <section className="section revs" id="reviews" aria-labelledby="h-reviews">
      <div className="wrap">
        <h2 id="h-reviews">Customer reviews</h2>
        <div className="revs-top">
          <div className="revs-score">
            <strong>{summary.average.toFixed(1)}</strong>
            <span>
              <Stars value={summary.average} size={18} />
              <span className="revs-based">
                Based on {summary.count.toLocaleString("en-US")} review{summary.count === 1 ? "" : "s"}
              </span>
            </span>
          </div>
          {fit != null ? <Scale label="Size & Fit" value={fit} kind="fit" /> : null}
          {compression != null ? <Scale label="Compression" value={compression} kind="level" /> : null}
        </div>
        {photos.length ? (
          <ul className="revs-photos">
            {photos.slice(0, 8).map((review) => (
              <li key={review.id}>
                <img
                  src={shopifyImageUrl(review.photo!.url, { width: 200, height: 200, crop: "center" })}
                  alt={review.photo!.altText || `Photo from ${review.name}`}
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
            const when = timeAgo(review.date);
            const details = [
              ["Dress size", review.dressSize],
              ["Age", review.age],
              ["Body type", review.bodyType],
              ["Height", review.height],
              ["Size purchased", review.sizePurchased],
            ].filter((pair): pair is [string, string] => Boolean(pair[1]));
            return (
              <li className="rev" key={review.id}>
                <div className="rev-who">
                  <div className="rev-author">
                    <span className="rev-avatar" aria-hidden="true">
                      {initials(review.name)}
                    </span>
                    <strong>{review.name}</strong>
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
                      {review.sizeFit != null ? <Scale label="Size & Fit" value={review.sizeFit} kind="fit" /> : null}
                      {review.compression != null ? (
                        <Scale label="Compression" value={review.compression} kind="level" />
                      ) : null}
                    </div>
                  ) : null}
                  {review.photo ? (
                    <img
                      className="rev-photo"
                      src={shopifyImageUrl(review.photo.url, { width: 240, height: 240, crop: "center" })}
                      alt={review.photo.altText || `Photo from ${review.name}`}
                      width={120}
                      height={120}
                      loading="lazy"
                    />
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>

        {reviews.length > shown ? (
          <button className="revs-more" type="button" onClick={() => setShown((count) => count + PAGE)}>
            Show more
          </button>
        ) : null}
      </div>
    </section>
  );
}
