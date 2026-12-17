import { chromium } from "playwright";
import sharp from "sharp";
import { serve } from "./preview.mjs";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { sections, sectionUrl, root, editions } from "./routes.ts";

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
  // Render a transparent, selection-specific poster from the actual rig for no-WebGL and first paint.
  const rig = await browser.newPage({ viewport: { width: 1440, height: 980 }, reducedMotion: "reduce" });
  await rig.route("**/sky/workbench-*.webp", (route) => route.fulfill({ status: 204 }));
  for (const index of sections.keys()) {
    await rig.goto(server.url + sectionUrl(index, false).slice(root.length));
    await rig.addStyleTag({
      content: `
      html,body,.skylight .horizon{background:transparent!important;border:none!important}
      body *{visibility:hidden}
      .skylight [data-machine]{position:fixed;inset:0 auto auto 0;width:960px;height:720px}
      .skylight [data-machine] canvas{visibility:visible}
    `,
    });
    const stage = rig.locator("[data-machine] canvas");
    await stage.waitFor();
    await rig.waitForTimeout(200);
    const pixels = await stage.screenshot({ omitBackground: true });
    const stats = await sharp(pixels).stats();
    if (stats.isOpaque || stats.channels[0].stdev < 10) throw Error("Invalid robot capture");
    const filename = "sky/workbench-" + index + ".webp";
    await sharp(pixels)
      .webp({ quality: 94 })
      .toFile(out + filename);
    await page.route("**/" + filename, (route) => route.fulfill({ path: out + filename }));
  }
  await rig.close();
  for (let i = 1; i <= editions.length; i++) {
    await page.goto(server.url + i + "/");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].filter((img) => img.checkVisibility()).map((img) => img.decode()),
      );
    });
    if (i === 1 || i === 6) await page.locator("[data-machine] canvas").waitFor();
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
