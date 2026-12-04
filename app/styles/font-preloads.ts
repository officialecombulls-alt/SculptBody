// Above-the-fold font files, preloaded by the home and landing page routes so
// headline and body text render in the brand fonts without a late swap.
import marcellus400 from "@fontsource/marcellus/files/marcellus-latin-400-normal.woff2?url";
import jost400 from "@fontsource/jost/files/jost-latin-400-normal.woff2?url";
import jost500 from "@fontsource/jost/files/jost-latin-500-normal.woff2?url";

export const fontPreloads = [marcellus400, jost400, jost500].map((href) => ({
  rel: "preload",
  as: "font",
  type: "font/woff2",
  href,
  crossOrigin: "anonymous" as const,
}));
