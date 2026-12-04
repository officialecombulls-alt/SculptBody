import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  // Oxygen deploys dist/client (assets) and dist/server (the Worker).
  buildDirectory: "dist",
  // Oxygen serves the assets itself; no SRI manifest needed in the Worker.
  subResourceIntegrity: false,
  future: {
    v8_middleware: true,
    unstable_optimizeDeps: true,
  },
} satisfies Config;
