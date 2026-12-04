// Above-the-fold font files, preloaded by the home and landing page routes so
// headline and body text render in the brand fonts without a late swap.
import cardo700 from "@fontsource/cardo/files/cardo-latin-700-normal.woff2?url";
import montserrat400 from "@fontsource/montserrat/files/montserrat-latin-400-normal.woff2?url";
import montserrat600 from "@fontsource/montserrat/files/montserrat-latin-600-normal.woff2?url";

export const fontPreloads = [cardo700, montserrat400, montserrat600].map((href) => ({
  rel: "preload",
  as: "font",
  type: "font/woff2",
  href,
  crossOrigin: "anonymous" as const,
}));
