import "~/styles/lp-styles";

import { LpPage } from "~/components/lp/LpChrome";
import { BRAND, LP_PATH, SALE_END } from "~/lib/lp-config";
import { seoTags } from "~/lib/seo";
import { fontPreloads } from "~/styles/font-preloads";

import type { Route } from "./+types/contact";

export const handle = { storeChrome: false };

export const links: Route.LinksFunction = () => fontPreloads;

export function meta() {
  return seoTags({
    title: `Contact us | ${BRAND.name}`,
    description: `Questions about sizing, orders or returns? Email ${BRAND.name} at ${BRAND.email}, ${BRAND.hours}.`,
    path: "/contact",
  });
}

export function loader() {
  return { saleActive: Date.now() < SALE_END };
}

export default function Contact({ loaderData }: Route.ComponentProps) {
  const home = LP_PATH;
  return (
    <LpPage title="Contact us" home={home} saleActive={loaderData.saleActive}>
      <div className="contact-card">
        <h2>We’re here to help</h2>
        <p>
          Write to <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> and a real person will reply, {BRAND.hours}.
        </p>
        <a className="btn" href={`mailto:${BRAND.email}`}>
          Email {BRAND.email}
        </a>
      </div>
      <p>To get you an answer faster, please include:</p>
      <ul className="contact-list">
        <li>Your order number (it's in your order confirmation email)</li>
        <li>The email address you ordered with</li>
        <li>For a fit or product question, the shade and size you have</li>
      </ul>
      <p>
        <strong>Tracking your order?</strong> Your tracking link is emailed to you when your order ships. Can't find it?
        Email us with your order number.
      </p>
      <div className="contact-links">
        <a href="/policies/shipping-policy">Shipping policy</a>
        <a href="/policies/refund-policy">Refunds &amp; returns</a>
        <a href={`${home}#size`}>Size guide</a>
      </div>
    </LpPage>
  );
}
