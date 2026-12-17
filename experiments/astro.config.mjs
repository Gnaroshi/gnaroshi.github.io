import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";

export default defineConfig({
  site: "https://gnaroshi.dev",
  base: "/homepage_test/",
  cacheDir: "./node_modules/.astro-studies",
  srcDir: "./experiments/",
  outDir: "./artifacts/homepage_test",
  publicDir: "./experiments/static",
  integrations: [mdx(), react()],
  devToolbar: { enabled: false },
  build: { assets: "bundles" },
});
