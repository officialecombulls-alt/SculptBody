import { type ReactNode, useEffect, useRef, useState } from "react";

import { BrandLogo } from "~/components/BrandLogo";
import { BRAND, DELIVERY_RANGE, GUARANTEE_NAME, SALE_NAME } from "~/lib/lp-config";

import { SaleContext, useDeliveryDate, useSaleActive } from "./Countdown";

/** The offer bar's messages. Sale wording disappears by itself at SALE_END. */
function announcementItems(saleActive: boolean, maxSavePercent: number | null) {
  const always = [
    GUARANTEE_NAME,
    "Free size exchange, even if tried on",
    `Delivered in ${DELIVERY_RANGE}`,
    "Bundle discount applied at checkout",
  ];
  return saleActive && maxSavePercent ? [`${SALE_NAME}: up to ${maxSavePercent}% off bundles`, ...always] : always;
}

/** How many times the messages repeat inside each half of the ticker, so it is wider than any screen. */
const TICKER_REPEATS = 3;

/**
 * Offer bar that scrolls sideways like a ticker. The track holds two identical
 * halves and slides left by exactly one half, so the loop is seamless. Screen
 * readers get the messages once, as plain text; the moving copy is hidden from them.
 * Hovering pauses it; with "reduce motion" switched on it stands still.
 *
 * The page's HTML holds each message once, standing still. The repeated copies
 * that make the scrolling loop are added in the browser, so search engines, link
 * previews and visitors whose scripts haven't loaded never see the text repeated.
 */
export function AnnouncementTicker({ maxSavePercent }: { maxSavePercent: number | null }) {
  const saleActive = useSaleActive();
  const items = announcementItems(saleActive, maxSavePercent);
  const [moving, setMoving] = useState(false);
  useEffect(() => setMoving(true), []);
  const row = moving ? Array.from({ length: TICKER_REPEATS }, () => items).flat() : items;
  return (
    <div className={`announce ticker${moving ? "" : " is-static"}`} role="region" aria-label="Offer">
      <p className="sr-only">{items.join(". ")}.</p>
      <div className="ticker-track" aria-hidden="true">
        {(moving ? [0, 1] : [0]).map((half) => (
          <ul className="ticker-group" key={half}>
            {row.map((text, index) => (
              <li key={index} className={index >= items.length ? "ticker-rep" : undefined}>
                {text}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Landing page offer bar. */
export function Announcement({ maxSavePercent }: { maxSavePercent: number | null }) {
  return <AnnouncementTicker maxSavePercent={maxSavePercent} />;
}

/**
 * `home` prefixes in-page anchors when the header is rendered off the landing page
 * (policies, contact), e.g. "/products/sculptbodysuit". `hasReviews` false drops the
 * Reviews link while there is no reviews section to jump to.
 */
export function Header({ home = "", hasReviews = true }: { home?: string; hasReviews?: boolean }) {
  return (
    <header className="header">
      <div className="wrap">
        <MobileMenu
          links={[
            { href: BRAND.homeUrl, label: "Home" },
            { href: `${home}#buy`, label: "Shop now" },
            { href: `${home}#size`, label: "Size guide" },
            ...(hasReviews ? [{ href: `${home}#reviews`, label: "Reviews" }] : []),
            { href: BRAND.trackOrderUrl, label: "Track my order" },
            { href: "/contact", label: "Contact us" },
          ]}
        />
        <nav className="nav" aria-label="Main">
          <a href={BRAND.homeUrl}>Home</a>
          <a href={`${home}#buy`}>Shop now</a>
          <a href={BRAND.trackOrderUrl}>Track my order</a>
        </nav>
        <a className="logo" href={BRAND.homeUrl} aria-label={`${BRAND.name} home`}>
          <BrandLogo height={15} />
        </a>
      </div>
    </header>
  );
}

/**
 * Phone menu: a hamburger that opens a drawer sliding in from the left (native
 * <dialog>, so focus is trapped and Escape closes it). Tapping the dimmed backdrop
 * or any link closes it too.
 */
export type MenuLink = { href: string; label: string };

export function MobileMenu({ links }: { links: MenuLink[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    ref.current?.showModal();
    setOpen(true);
  };
  const close = () => {
    const dialog = ref.current;
    if (!dialog?.open) return;
    dialog.classList.add("is-closing");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      dialog.classList.remove("is-closing");
      dialog.close();
    }, reduce ? 0 : 250);
  };

  // Lock page scroll while the drawer is open.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  const small = [
    { href: "/policies/shipping-policy", label: "Shipping" },
    { href: "/policies/refund-policy", label: "Refunds & returns" },
    { href: "/policies/privacy-policy", label: "Privacy policy" },
    { href: "/policies/terms-of-service", label: "Terms of service" },
  ];

  return (
    <>
      <button className="menu-btn" type="button" onClick={show} aria-label="Open menu" aria-expanded={open} aria-controls="lp-menu">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>
      <dialog
        className="drawer"
        id="lp-menu"
        ref={ref}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="drawer-panel">
          <div className="drawer-head">
            <BrandLogo height={14} />
            <button className="drawer-close" type="button" onClick={close} aria-label="Close menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label="Menu">
            <ul className="drawer-links">
              {links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} onClick={close}>
                    {link.label}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            <ul className="drawer-small">
              {small.map((link) => (
                <li key={link.label}>
                  <a href={link.href} onClick={close}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="drawer-contact">
            Questions? <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
          </p>
        </div>
      </dialog>
    </>
  );
}

export function Footer({ home = "" }: { home?: string }) {
  return (
    <footer className="footer">
      <div className="wrap grid">
        <div className="footer-brand">
          <BrandLogo height={17} lazy />
          <p>
            Get in touch: <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
          </p>
          <p>{BRAND.hours}</p>
        </div>
        <nav aria-label="Footer">
          <a href={BRAND.homeUrl}>Home</a>
          <a href={`${home}#buy`}>Shop now</a>
          <a href={BRAND.trackOrderUrl}>Track my order</a>
          <a href="/contact">Contact us</a>
          <a href="/policies/shipping-policy">Shipping</a>
          <a href="/policies/refund-policy">Refunds &amp; returns</a>
          <a href="/policies/privacy-policy">Privacy policy</a>
          <a href="/policies/terms-of-service">Terms of service</a>
        </nav>
        <p className="legal">
          © {new Date().getFullYear()} {BRAND.name}
        </p>
      </div>
    </footer>
  );
}

/**
 * Mobile sticky bar: shows once the element with `watchId` (the buy button) has
 * scrolled off the top of the screen. Hidden from assistive tech while off screen.
 */
export function StickyBar({ label, watchId }: { label: string; watchId: string }) {
  const [shown, setShown] = useState(false);
  const deliveryDate = useDeliveryDate();
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const target = document.getElementById(watchId);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [watchId]);

  return (
    <div className={`sticky${shown ? " is-shown" : ""}`} aria-hidden={!shown}>
      <div className="sticky-text">
        <strong>{label}</strong>
        <span className="small muted">Arrives {deliveryDate ?? `in ${DELIVERY_RANGE}`}</span>
      </div>
      <a ref={linkRef} className="btn" href="#buy" tabIndex={shown ? 0 : -1}>
        Choose your bundle
      </a>
    </div>
  );
}

/** Shell for text pages (policies, contact) with the landing page's header and footer. */
export function LpPage({
  title,
  home,
  saleActive,
  children,
}: {
  title: string;
  home: string;
  saleActive: boolean;
  children: ReactNode;
}) {
  return (
    <SaleContext.Provider value={saleActive}>
      <div className="lp">
        <a className="skip" href="#main-content">
          Skip to content
        </a>
        <Header home={home} />
        <main id="main-content" tabIndex={-1}>
          <article className="page">
            <div className="wrap">
              <a className="page-back" href={home}>
                ← Back to shop
              </a>
              <h1 className="display">{title}</h1>
              {children}
            </div>
          </article>
        </main>
        <Footer home={home} />
      </div>
    </SaleContext.Provider>
  );
}
