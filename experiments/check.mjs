import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
import { serve } from "./preview.mjs";
import { sections, sectionUrl, root, objects } from "./routes.ts";

const server = await serve();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(7500);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const checked = new Set();
  const audit = async (id) => {
    const results = await new AxeBuilder({ page }).analyze();
    for (const issue of results.violations)
      errors.push([id, issue.id, issue.nodes[0].target, issue.nodes[0].failureSummary?.slice(0, 175)]);
  };
  for (const lang of ["", "ko/"])
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: width >= 1024 ? 940 : 850 });
      const reduced = width === 390;
      await page.emulateMedia({
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      const routes = [
        "",
        "1/",
        "2/",
        "3/",
        "4/",
        "5/",
        ...sections.map((_, i) => sectionUrl(i, false).slice(root.length)),
      ];
      for (const [n, route] of routes.entries()) {
        const id = lang + route;
        await page.goto(server.url + id);
        await page.evaluate(() => document.fonts.ready);
        assert.equal(
          await page.locator('meta[name="robots"]').getAttribute("content"),
          "noindex,nofollow,noarchive",
        );
        assert.equal(await page.locator("h1").count(), 1);
        if (n === 1) await page.locator("[data-machine] canvas").waitFor();
        if (n === 4) await page.locator(".exposure img").waitFor({ state: "hidden" });
        if (width === 1440 || width === 390) await audit(id);
        if (width === 1440)
          for (const url of await page.locator("a").evaluateAll((nodes) => nodes.map((a) => a.href))) {
            if (checked.has(url) || !url.startsWith(new URL(server.url).origin)) continue;
            const response = await page.request.get(url);
            assert.ok(response.ok(), url);
            checked.add(url);
          }
        const toggle = page.locator("[data-switch]:visible").first();
        if (await toggle.count()) {
          await toggle.click();
          await page.locator("#switch[open]").waitFor();
          await page.keyboard.press("Escape");
          assert.equal(await page.locator("#switch[open]").count(), 0);
        }
        if (n === 1) {
          const scene = page.locator(".machine canvas");
          const a = await scene.screenshot();
          assert.ok((await sharp(a).stats()).channels[0].stdev > 15);
          await page.locator("[data-pick]").last().click();
          await page.locator("[data-lift]").click();
          await page.waitForTimeout(reduced ? 90 : 560);
          assert.notDeepEqual(a, await scene.screenshot());
          assert.equal(await page.locator("section:visible h2").innerText(), "Gnaroshi Studio");
        }
        if (n === 2) {
          await page.locator('[data-sky="2"]').click();
          await page.locator("[data-app]").nth(1).click();
          assert.equal(await page.locator("article:visible h2").innerText(), "PaperFlow");
          await page.locator(".browser [data-max]").click();
          await page.locator(".browser [data-min]").click();
          await page.locator('[data-window="0"]').click();
        }
        if (n === 3) {
          await page.locator(".turn button").last().click();
          assert.equal(await page.locator("article:visible h2").innerText(), "Gnaroshi Studio");
          await page.locator(".zoom:visible").click();
          await page.locator(".proof[open]").waitFor();
          await page.keyboard.press("Escape");
        }
        if (n === 4) {
          const portrait = page.locator(".exposure canvas");
          if (width === 1440) await page.waitForTimeout(880);
          const first = await portrait.screenshot();
          assert.ok((await sharp(first).stats()).channels[0].stdev > 10);
          await page.locator("[data-focus]").nth(1).click();
          await page.locator("input").press("End");
          await page.waitForTimeout(130);
          assert.notDeepEqual(first, await portrait.screenshot());
        }
        if (n === 5) {
          await page.keyboard.press("s");
          await page.locator(".next").click();
          assert.equal(await page.locator("article:visible h2").innerText(), "PaperFlow");
          await page.locator(".preview:visible").click();
          await page.locator(".full[open]").waitFor();
          await page.keyboard.press("Escape");
          await page.locator("input").press("Home");
          assert.equal(await page.locator("output:visible").innerText(), "01/03");
        }
        if (n >= 6) {
          const index = n - 6;
          const verify = async (i) => {
            assert.equal(new URL(page.url()).pathname, sectionUrl(i, !!lang));
            assert.equal(await page.locator(".paths [aria-current]").innerText(), sections[i]);
            assert.equal(await page.locator(".chapter:visible").getAttribute("aria-label"), sections[i]);
            assert.equal(await page.locator(".language").getAttribute("href"), sectionUrl(i, !lang));
            await page.locator('[data-machine][data-selected="' + i + '"]').waitFor();
          };
          await verify(index);
          assert.ok(
            await page.locator(".chapter-name").evaluate((e) => {
              const range = document.createRange();
              range.selectNodeContents(e);
              return range.getClientRects().length === 1;
            }),
            "chapter heading fits",
          );
          const canvas = page.locator("[data-machine] canvas");
          const rig = page.locator("[data-machine]");
          const lamp = page.locator("[data-lamp]");
          const lighting = async (dark) => {
            const theme = dark ? "dark" : "light";
            await page.locator("[data-machine][data-lighting=" + theme + "]").waitFor();
            assert.equal(await lamp.getAttribute("aria-checked"), String(dark));
            assert.equal(
              await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme),
              dark ? "dark" : "light",
            );
          };
          await lighting(true);
          if (index === 0 && (width === 1440 || width === 390)) {
            // Sample an opaque patch of the instrument rack, away from the lamp and grid.
            const sample = async () => {
              const shot = sharp(await canvas.screenshot());
              const { width: w, height: h } = await shot.metadata();
              const unit = Math.min(w / 11, h / 8);
              return shot
                .extract({
                  left: Math.round(w / 2 - 2.17 * unit),
                  top: Math.round(h / 2 - 0.5 * unit),
                  width: Math.round(unit),
                  height: Math.round(unit),
                })
                .raw()
                .toBuffer();
            };
            const night = await sample();
            const base = await lamp.boundingBox();
            const frame = await canvas.boundingBox();
            assert.ok(base.x > frame.x + frame.width * 0.7 && base.y > frame.y + frame.height * 0.6);
            const [dx, dy] = await lamp.evaluate((button) => [
              Number(button.getAttribute("data-dx")),
              Number(button.getAttribute("data-dy")),
            ]);
            await page.mouse.click(base.x + base.width / 2 + dx, base.y + base.height / 2 + dy);
            await lighting(false);
            assert.notDeepEqual(night, await sample());
            await page.reload();
            await lighting(false);
            await verify(0);
            if (reduced)
              assert.equal(await lamp.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
            await lamp.press("Space");
            await lighting(true);
            if (!reduced) {
              await lamp.evaluate((button) => {
                if (!(button instanceof HTMLButtonElement)) throw Error("Lamp must be a button");
                for (let i = 0; i < 6; i++) button.click();
              });
              await lighting(true);
            }
            await page.mouse.move(0, 0);
          }
          if (width === 1440 || width === 390) {
            // A tall-page capture can deliver two opposite intersection changes together.
            await page.screenshot({ fullPage: true });
            await page.waitForTimeout(150);
            const before = await rig.getAttribute("data-frames");
            await page.waitForTimeout(120);
            assert.equal(await rig.getAttribute("data-frames"), before, "no idle rendering");
            if (width === 1440) {
              // Check the composited viewport, not a canvas locator that scrolls back into view.
              await page.evaluate(() => window.scrollTo(0, 300));
              await page.waitForTimeout(120);
              const sample = await sharp(await page.screenshot())
                .extract({ left: 790, top: 118, width: 375, height: 110 })
                .png()
                .toBuffer();
              assert.ok((await sharp(sample).stats()).channels[0].stdev > 24, "visible under sticky header");
              await page.evaluate(() => window.scrollTo(0, 0));
            }
          }
          const pixels = await canvas.screenshot();
          assert.ok((await sharp(pixels).stats()).channels[0].stdev > 24, "workbench is visible");
          if (index === 0) {
            // Project the center of the second label in the front row at the initial view.
            const rect = await canvas.boundingBox();
            const scale = Math.min(rect.width / 11, rect.height / 8);
            await page.mouse.click(
              rect.x + rect.width / 2 - 2.08 * scale,
              rect.y + rect.height / 2 + 1.75 * scale,
            );
            await verify(1);
            assert.notDeepEqual(pixels, await canvas.screenshot());
            await page.goBack();
            await verify(0);
            await page.goForward();
            await verify(1);
            await page.locator(".paths a").last().press("Enter");
            await verify(3);
            await page.locator("[data-step='1']").click();
            await verify(0);
          }
          if (index === 1) {
            await page.locator(".topic summary").first().click();
            await page.locator(".topic details[open]").waitFor();
            const plates = page.locator("[data-plate]");
            assert.equal(await plates.count(), 3);
            for (const plate of await plates.all()) {
              const kind = await plate.getAttribute("data-plate");
              const buttons = plate.locator(".plate-controls button");
              const height = (await plate.boundingBox()).height;
              assert.equal(await buttons.count(), kind === "contact" ? 3 : 2);
              for (const [i, control] of (await buttons.all()).entries()) {
                await control.press("Enter");
                assert.equal(await plate.locator('[aria-pressed="true"]').count(), 1);
                const image = plate.locator("img:visible");
                await image.evaluate((img) => img.decode());
                assert.ok((await image.getAttribute("src")).endsWith(kind + "-" + i + ".webp"));
                assert.equal(await plate.locator('figcaption [aria-hidden="false"]').count(), 1);
                assert.ok(Math.abs((await plate.boundingBox()).height - height) < 1);
              }
            }
          }
          if (index === 2) {
            await page.locator("[data-app-index]").last().click();
            await page.locator("[data-frame='0']:visible").click();
            assert.equal(await page.locator(".gallery h3:visible").innerText(), "ContentDeck");
            assert.equal(await page.locator(".gallery figure:visible").count(), 1);
          }
          if (index === 1 || index === 2) {
            await page.locator("[data-zoom]:visible").first().click();
            await page.locator(".lightbox[open] img").evaluate((img) => img.decode());
            if (index === 1) {
              assert.ok(
                (await page.locator(".lightbox img").getAttribute("src")).endsWith("adapters-1.webp"),
              );
              assert.match(await page.locator(".lightbox figcaption").innerText(), /SimVLA/);
            }
            await page.keyboard.press("Escape");
            assert.equal(await page.locator("dialog[open]").count(), 0);
          }
          const models = page.locator("[data-model]:visible");
          assert.equal(await models.count(), [4, 3, 1, 1][index]);
          if (width === 390 || (width === 1440 && !lang)) {
            for (const model of await models.all()) {
              assert.ok(objects.includes(await model.getAttribute("data-model")));
              await model.scrollIntoViewIfNeeded();
              await model.locator("img").evaluate((img) => img.decode());
              const rect = await model.boundingBox();
              assert.ok(Math.abs(rect.width - rect.height) < 1, "one frame per model");
              const start = await model.screenshot();
              await model.press("Enter");
              await page.locator("[data-pose='4']:visible").waitFor();
              assert.notDeepEqual(start, await model.screenshot());
              await model.press("Home");
              assert.equal(await model.getAttribute("data-pose"), "0");
              const x = rect.x + rect.width / 2,
                y = rect.y + rect.height / 2;
              await page.mouse.move(x, y);
              await page.mouse.down();
              await page.mouse.move(x + 32, y, { steps: 4 });
              await page.mouse.up();
              assert.equal(await model.getAttribute("data-pose"), "13");
              await model.press("Home");
            }
          }
        }
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          id + width,
        );
      }
      console.log(lang || "en", width, routes.length, "routes");
    }
  console.log(checked.size, "local destinations");
  const flat = await browser.newPage({ javaScriptEnabled: false });
  for (const i of sections.keys()) {
    await flat.goto(server.url + sectionUrl(i, false).slice(root.length));
    await flat.locator("[data-machine] img").evaluate((img) => img.decode());
    await flat
      .locator("[data-model]:visible img")
      .first()
      .evaluate((img) => {
        img.loading = "eager";
        return img.decode();
      });
    assert.equal(await flat.locator(".chapter:visible").getAttribute("aria-label"), sections[i]);
  }
  const fallback = await browser.newPage({ reducedMotion: "reduce" });
  await fallback.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
    const context = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith("webgl") ? null : context.call(this, type, ...args);
    };
  });
  await fallback.goto(server.url + "ko/6/");
  await fallback.locator("[data-lamp]").press("Enter");
  await fallback.locator(".paths a").last().click();
  await fallback.locator("[data-machine] img").evaluate(async (img) => {
    await img.decode();
    if (img.hidden || !img.src.endsWith("workbench-light-3.webp")) throw Error("incorrect poster");
  });
  if (errors.length) {
    console.error(JSON.stringify(errors.slice(0, 8)));
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  await server.close();
}
