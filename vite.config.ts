import { reactRouter } from "@react-router/dev/vite";
import { oxygen } from "@shopify/mini-oxygen/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [oxygen(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    // Strict CSP friendly: never inline assets as data URIs.
    assetsInlineLimit: 0,
  },
  ssr: {
    optimizeDeps: {
      include: [
        "react",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "react-dom",
        "react-dom/server",
        "react-router > set-cookie-parser",
        "react-router > cookie",
        "react-router",
      ],
    },
  },
});
