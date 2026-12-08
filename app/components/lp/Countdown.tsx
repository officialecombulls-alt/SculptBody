import { createContext, useContext, useEffect, useState } from "react";

import { DELIVERY_DAYS, SALE_END } from "~/lib/lp-config";
import { useCopy } from "~/lib/lp-copy";

type Remaining = { ms: number; d: number; h: number; m: number; s: number };

function remaining(now: number): Remaining {
  const ms = Math.max(0, SALE_END - now);
  const total = Math.floor(ms / 1000);
  return {
    ms,
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Time left until SALE_END, or null until mounted. The server and the first client
 * render both show the fallback, so the clock never causes a hydration mismatch.
 */
export function useCountdown(): Remaining | null {
  const [left, setLeft] = useState<Remaining | null>(null);
  useEffect(() => {
    const tick = () => {
      const next = remaining(Date.now());
      setLeft(next);
      return next.ms;
    };
    if (tick() === 0) return;
    const timer = window.setInterval(() => {
      if (tick() === 0) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return left;
}

/** Whether the sale was running when the page was rendered (set by the route loader). */
export const SaleContext = createContext(false);

/**
 * True while the sale runs. Starts from the server's answer (so the first render
 * matches), then flips to false live if the clock runs out while the page is open.
 */
export function useSaleActive(): boolean {
  const renderedActive = useContext(SaleContext);
  const left = useCountdown();
  return left ? left.ms > 0 : renderedActive;
}

/** "02d 20h 43m 40s", as in the design. */
export function CountdownText() {
  const left = useCountdown();
  if (!left) return <>00d 00h 00m 00s</>;
  return <>{`${pad(left.d)}d ${pad(left.h)}h ${pad(left.m)}m ${pad(left.s)}s`}</>;
}

/**
 * "Dec 10 – Dec 13": the delivery window (today + DELIVERY_DAYS.min to .max) in the
 * shopper's own timezone, or null before mount.
 */
export function useDeliveryDate(): string | null {
  const [label, setLabel] = useState<string | null>(null);
  const { locale } = useCopy();
  useEffect(() => {
    const day = (offset: number) => {
      const date = new Date();
      date.setDate(date.getDate() + offset);
      return date.toLocaleDateString(locale, { month: "short", day: "numeric" });
    };
    setLabel(`${day(DELIVERY_DAYS.min)} – ${day(DELIVERY_DAYS.max)}`);
  }, [locale]);
  return label;
}
