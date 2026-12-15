import { chromium } from "playwright";
import sharp from "sharp";
import { serve } from "./preview.mjs";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const out = "artifacts/homepage_test/";
const sha = (cwd) => execFileSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8" }).trim();
const deployed = JSON.parse(readFileSync("dist/build-info.json", "utf8"));
const feed = process.env.CONTENT_FEED_PATH || ".content-feed";
const contentFeedCommit = sha(feed);
if (deployed.contentFeedCommit !== contentFeedCommit) throw Error("Build and preview feed must match");
mkdirSync(out + "licenses", { recursive: true });
for (const family of [
  "fontsource-variable/space-grotesk",
  "fontsource-variable/fraunces",
  "fontsource/barlow-condensed",
  "fontsource/ibm-plex-mono",
  "fontsource/silkscreen",
]) {
  copyFileSync("node_modules/@" + family + "/LICENSE", out + "licenses/" + family.split("/")[1] + ".txt");
}
writeFileSync(
  out + "build-info.json",
  JSON.stringify(
    {
      ...deployed,
      websiteCommit: sha("."),
      contentFeedCommit,
      builtAt: process.env.BUILD_TIMESTAMP || new Date().toISOString(),
      environment: "preview",
      scope: "/homepage_test/",
    },
    null,
    2,
  ) + "\n",
);

const server = await serve();
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  mkdirSync(out + "covers", { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 980 }, reducedMotion: "reduce" });
  for (let i = 1; i <= 5; i++) {
    await page.goto(server.url + i + "/");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter((img) => img.checkVisibility()).map((img) => img.decode()));
    });
    if (i === 1) await page.locator("[data-machine] canvas").waitFor();
    if (i === 4) await page.locator(".exposure img").waitFor({ state: "hidden" });
    await page.waitForTimeout(180);
    await sharp(await page.screenshot())
      .resize(1000, 680, { fit: "inside" })
      .webp({ quality: 88 })
      .toFile(out + "covers/" + i + ".webp");
  }
} finally {
  await browser.close();
  await server.close();
}
