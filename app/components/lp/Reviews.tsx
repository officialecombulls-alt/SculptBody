import { useState } from "react";

import { shopifyImageUrl } from "~/lib/image";
import { RATING_PREVIEW, REVIEW_COUNT_TOTAL } from "~/lib/lp-config";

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
};

/** `preview` (the ?rating-preview URL) swaps in the RATING_PREVIEW placeholder. */
export function reviewSummary(reviews: Review[], preview = false) {
  if (preview) return RATING_PREVIEW;
  if (!reviews.length) return null;
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const count = Math.max(REVIEW_COUNT_TOTAL ?? 0, reviews.length);
  return { average: Math.round(average * 10) / 10, count };
}

/** "05/22/2025", as in the Judge.me widget. */
function formatDate(value: string | null) {
  if (!value) return null;
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric", timeZone: "UTC" });
}

const PAGE = 5;

/**
 * Reviews in the Pear / Judge.me list style. Real reviews only: "Review" metaobject
 * entries in Shopify admin. With no Active entries the section hides (no invented reviews).
 * "Write a review" is shown but disabled until a review form is connected.
 */
export function Reviews({ reviews, ratingPreview = false }: { reviews: Review[]; ratingPreview?: boolean }) {
  const [shown, setShown] = useState(PAGE);
  const summary = reviewSummary(reviews, ratingPreview);
  const anyVerified = reviews.some((review) => review.verified);
  if (!summary) return null;

  return (
    <section className="section revs" id="reviews" aria-labelledby="h-reviews">
      <div className="wrap">
        <header className="revs-head">
          <h2 id="h-reviews">Reviews</h2>
          {summary ? (
            <p className="revs-summary">
              <span>Rated</span>
              <strong>{summary.average.toFixed(1)}</strong>
              <span>
                from {summary.count.toLocaleString("en-US")} Review{summary.count === 1 ? "" : "s"}
              </span>
              {anyVerified ? (
                <span className="revs-verified">
                  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="1" y="1" width="22" height="22" rx="3" fill="#111" />
                    <path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Verified
                </span>
              ) : null}
            </p>
          ) : (
            <p className="revs-empty">No reviews yet. Reviews from customers will appear here.</p>
          )}
          <button className="revs-write" type="button" disabled aria-disabled="true" title="Coming soon">
            Write a review
          </button>
        </header>

        {reviews.length ? (
          <ol className="revs-list">
            {reviews.slice(0, shown).map((review) => {
              const date = formatDate(review.date);
              return (
                <li className="rev" key={review.id}>
                  <Stars value={review.rating} size={17} />
                  <div className="rev-author">
                    <span className="rev-avatar" aria-hidden="true">
                      {review.name.trim().charAt(0).toUpperCase()}
                    </span>
                    <span>
                      <strong>{review.name}</strong>
                      {date ? <span className="rev-date">{date}</span> : null}
                    </span>
                  </div>
                  {review.title ? <p className="rev-title">{review.title}</p> : null}
                  <p className="rev-body">{review.body}</p>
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
                </li>
              );
            })}
          </ol>
        ) : null}

        {reviews.length > shown ? (
          <button className="revs-more" type="button" onClick={() => setShown((count) => count + PAGE)}>
            Show more reviews
          </button>
        ) : null}
      </div>
    </section>
  );
}
