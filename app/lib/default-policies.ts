import { BRAND, DELIVERY_RANGE, GUARANTEE_DAYS, GUARANTEE_NAME } from "~/lib/lp-config";

/**
 * Built-in policy pages, shown only while the matching policy is empty in Shopify
 * admin (Settings → Policies). As soon as a policy is saved there, Shopify's text
 * replaces the one here, so this is a safety net, not the source of truth.
 *
 * Everything below repeats promises the store already makes on its pages:
 * the 30-day Fit Guarantee (money back, free size exchange even if tried on), delivery in DELIVERY_RANGE, shipping cost
 * shown at checkout, tracking by email, damaged items reported within 48 hours.
 * Nothing here adds a promise the store hasn't made. Review it with the merchant.
 */
export type DefaultPolicy = { handle: string; title: string; body: string };

const email = `<a href="mailto:${BRAND.email}">${BRAND.email}</a>`;

const REFUND: DefaultPolicy = {
  handle: "refund-policy",
  title: "Refund policy",
  body: `
<p>We want you to love your bodysuit. Our <strong>${GUARANTEE_NAME}</strong> gives you <strong>${GUARANTEE_DAYS} days from the day your order is delivered</strong> to get the right fit or your money back.</p>

<h2>Free size exchange, even if you've tried it on</h2>
<p>Ordered the wrong size? Exchange it for another size for free within ${GUARANTEE_DAYS} days of delivery, even if you've tried it on. Please keep the tags on and don't wash it. Exchanges are subject to stock; if the size you want is sold out, we'll refund you instead.</p>

<h2>Money back</h2>
<ul>
  <li>Changed your mind? Return it within ${GUARANTEE_DAYS} days of delivery for your money back.</li>
  <li>For a refund, items must be unworn and unwashed, in their original packaging with the tags on.</li>
</ul>
<p>Shapewear is worn next to the skin, so for hygiene reasons we can't refund items that have been worn beyond trying on, washed or had their tags removed.</p>

<h2>How to return or exchange</h2>
<ol>
  <li>Email ${email} with your order number and whether you'd like a refund or a different size.</li>
  <li>We'll reply with the return address and instructions. Please don't send anything back before you hear from us, as returns sent without instructions can't be matched to your order.</li>
  <li>Pack the item in its original packaging and send it back.</li>
</ol>

<h2>Refunds</h2>
<p>Once your return arrives and we've checked it, we'll email you and refund the payment method you used at checkout. Your bank or card provider may take a few business days to show the refund.</p>

<h2>Damaged, faulty or wrong items</h2>
<p>If your order arrives damaged or isn't what you ordered, email ${email} within 48 hours of delivery with your order number and photos of the item and packaging. We'll put it right.</p>

<h2>Questions</h2>
<p>Email ${email}, ${BRAND.hours}.</p>
`,
};

const SHIPPING: DefaultPolicy = {
  handle: "shipping-policy",
  title: "Shipping policy",
  body: `
<h2>Delivery time</h2>
<p>Orders arrive in <strong>${DELIVERY_RANGE}</strong> from the day you order. This is an estimate: delays at the carrier or at customs can occasionally add a few days.</p>

<h2>Shipping cost</h2>
<p>The shipping cost for your address is shown at checkout before you pay.</p>

<h2>Where we ship</h2>
<p>We ship to the countries you can select at checkout.</p>

<h2>Tracking</h2>
<p>When your order ships, we email you a tracking link so you can follow it to your door. Can't find it? Check your spam folder, or email ${email}.</p>

<h2>Customs and import charges</h2>
<p>Depending on your country, your local customs office may charge import duties or taxes when the parcel arrives. These charges are set by your country, not by us.</p>

<h2>Address problems and lost parcels</h2>
<p>Please check your address carefully at checkout. If you spot a mistake, email ${email} as soon as possible and we'll do our best to correct it before the order ships. If your tracking hasn't moved for a while or your parcel hasn't arrived, email us with your order number and we'll look into it with the carrier.</p>

<h2>Damaged on arrival</h2>
<p>If your parcel arrives damaged, email ${email} within 48 hours of delivery with photos. See our <a href="/policies/refund-policy">refund policy</a>.</p>
`,
};

const TERMS: DefaultPolicy = {
  handle: "terms-of-service",
  title: "Terms of service",
  body: `
<p>These terms apply when you use this website and buy from ${BRAND.name}. By placing an order, you agree to them.</p>

<h2>Products and prices</h2>
<p>We do our best to show our products, colours and sizes accurately, but screens and lighting can make colours look slightly different. Prices are shown on the product page and the final price, including any discounts and the shipping cost, is shown at checkout before you pay.</p>
<p>If we've made a mistake with a price or a product description, we may cancel the affected order and refund you in full.</p>

<h2>Orders and payment</h2>
<p>Payments are processed securely at checkout; we never see or store your full card details. We may cancel an order, for example if an item is out of stock or we suspect fraud, and we'll refund any payment in full if we do.</p>

<h2>Shipping, returns and refunds</h2>
<p>Delivery is covered by our <a href="/policies/shipping-policy">shipping policy</a>, and returns, exchanges and refunds by our <a href="/policies/refund-policy">refund policy</a>. Nothing in these terms limits any rights you have under the consumer laws of your country.</p>

<h2>Your information</h2>
<p>How we collect and use your information is explained in our <a href="/policies/privacy-policy">privacy policy</a>.</p>

<h2>Website content</h2>
<p>The text, photos, logos and design of this website belong to ${BRAND.name} or are used with permission. Please don't copy or reuse them without asking us first.</p>

<h2>Liability</h2>
<p>We're responsible for the products we sell as described on this website. To the extent the law allows, we aren't responsible for losses that weren't foreseeable, or for problems caused by events outside our reasonable control.</p>

<h2>Changes to these terms</h2>
<p>We may update these terms from time to time. The version on this page when you place your order is the one that applies to it.</p>

<h2>Contact</h2>
<p>Questions about these terms? Email ${email}, ${BRAND.hours}.</p>
`,
};

export const DEFAULT_POLICIES: Record<string, DefaultPolicy> = {
  [REFUND.handle]: REFUND,
  [SHIPPING.handle]: SHIPPING,
  [TERMS.handle]: TERMS,
};
