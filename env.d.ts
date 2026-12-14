/// <reference types="vite/client" />
/// <reference types="react-router" />
/// <reference types="@shopify/oxygen-workers-types" />

/** Worker bindings: Oxygen environment variables (and `.env` locally through MiniOxygen). */
interface Env {
  PUBLIC_STORE_DOMAIN: string;
  PUBLIC_STOREFRONT_API_TOKEN?: string;
  PRIVATE_STOREFRONT_API_TOKEN?: string;
  PUBLIC_STOREFRONT_ID?: string;
  PUBLIC_CHECKOUT_DOMAIN?: string;
  SHOP_ID?: string;
  /** Optional: replaces META_PIXEL_ID (app/lib/meta-pixel.ts). Public: it is sent to the browser. */
  PUBLIC_META_PIXEL_ID?: string;
  SESSION_SECRET?: string;
}
