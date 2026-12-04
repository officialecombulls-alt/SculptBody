import { useCallback, useEffect, useState } from "react";
import { useFetcher } from "react-router";

/** A line for the landing page's direct checkout, in Storefront API `CartLineInput` shape. */
export type LpCartLine = {
  merchandiseId: string;
  quantity: number;
  attributes: Array<{ key: string; value: string }>;
};

/**
 * One buy action for the landing page's bundle picker.
 *
 * Posts the lines to the landing page route's `action`, which creates a fresh
 * Storefront API cart holding only these lines and redirects to its
 * `checkoutUrl`. No store cart is kept, so going back from
 * checkout and buying again can't double the quantity.
 */
export function useLpCheckout() {
  const fetcher = useFetcher<{ error?: string }>();
  const [submitted, setSubmitted] = useState(false);
  const error = fetcher.state === "idle" ? fetcher.data?.error : undefined;

  // A failed checkout re-enables the buttons.
  useEffect(() => {
    if (error) setSubmitted(false);
  }, [error]);

  // Coming back from checkout via the back button restores this page from the
  // back/forward cache with the buttons still busy; re-enable them.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setSubmitted(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const { submit } = fetcher;
  const checkout = useCallback(
    (lines: LpCartLine[]) => {
      if (!lines.length) return;
      setSubmitted(true);
      void submit({ lines: JSON.stringify(lines) }, { method: "post" });
    },
    [submit],
  );

  return { checkout, pending: submitted || fetcher.state !== "idle", error };
}
