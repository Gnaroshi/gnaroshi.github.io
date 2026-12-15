import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://gnaroshi.dev",
  base: "/homepage_test/",
  cacheDir: "./node_modules/.astro-studies",
  srcDir: "./experiments/",
  outDir: "./artifacts/homepage_test",
  publicDir: "./experiments/static",
  integrations: [react()],
  devToolbar: { enabled: false },
  build: { assets: "bundles" },
});
