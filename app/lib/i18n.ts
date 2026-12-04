import { defineShopifyI18n } from "@shopify/hydrogen";

// Single-locale storefront. Prices follow the buyer's market at checkout.
export const i18n = defineShopifyI18n({
  defaultLocale: { language: "EN", country: "US" },
});
