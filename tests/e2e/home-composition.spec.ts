import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { preferredPublicBlogRecords } from "../helpers/publicBlogInventory";

for (const [locale, prefix] of [
  ["en", ""],
  ["ko", "/ko"],
] as const) {
  test(`Home tools and chapters are accessible (${locale})`, { tag: "@a11y" }, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(prefix + "/");
    for (const theme of ["dark", "light"]) {
      await page.evaluate((theme) => {
        document.documentElement.dataset.theme = theme;
      }, theme);
      for (const link of await page.locator("[data-chapter]").all()) {
        await link.click();
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
      }
    }
    for (const model of ["badge", "papers", "cap", "award", "typewriter"]) {
      await page.locator("[data-chapter=" + (model === "typewriter" ? "blog" : "about") + "]").click();
      await page.locator("[data-model=" + model + "]").click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-model=" + model + "]")).toBeFocused();
    }
  });

  test(`Workbench layout, lamp and chapters (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(prefix + "/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    for (const width of [1440, 1024, 900, 768, 390, 320]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 900 });
      for (const link of await page.locator("[data-chapter]").all()) {
        await link.click();
        await expect(page.locator(".chapter:visible")).toHaveCount(1);
        await expect(page.locator(".paths [aria-current]")).toHaveCount(1);
        await expect(link).toHaveAttribute("aria-current", "location");
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        ).toBeLessThanOrEqual(1);
        const overlaps = await page.locator("[data-model]:visible").evaluateAll((buttons) =>
          buttons
            .filter((b) => {
              const a = b.getBoundingClientRect();
              return Array.from(b.parentElement!.querySelectorAll("h3,strong,p,a")).some((node) => {
                const r = node.getBoundingClientRect();
                return r.width && r.x < a.right && r.right > a.x && r.y < a.bottom && r.bottom > a.y;
              });
            })
            .map((b) => b.getAttribute("data-model")),
        );
        expect(overlaps, String(width)).toEqual([]);
      }
    }
    await expect(page.locator(".journal article")).toHaveCount(preferredPublicBlogRecords(locale).length);
    await page.locator("[data-lamp]").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(page.locator("[data-lamp]")).toHaveAttribute("aria-checked", "false");
    await expect(page.locator(".paths [aria-current]")).toHaveText("Blog");
    await page.locator(".language-switcher a").click();
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "en" ? "ko" : "en");
    await expect(page.locator(".paths [aria-current]")).toHaveText("Blog");
  });
}

test("each object operates on its own material and dragging does not activate it", async ({ page }) => {
  await page.goto("/");
  const badge = page.locator("[data-model=badge]");
  await badge.scrollIntoViewIfNeeded();
  const rect = (await badge.boundingBox())!;
  await page.mouse.move(rect.x + 10, rect.y + 20);
  await page.mouse.down();
  await page.mouse.move(rect.x + 56, rect.y + 20, { steps: 6 });
  await page.mouse.up();
  await expect(badge).not.toHaveAttribute("data-pose", "0");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await badge.press("Home");
  await expect(badge).toHaveAttribute("data-pose", "0");
  await badge.press("Enter");
  await expect(page.locator("#tool-badge a[download]")).toHaveAttribute("href", "/profile.vcf");
  await page.keyboard.press("Escape");
  await page.locator("[data-model=papers]").click();
  await expect(page.locator("[data-copy]")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await page.locator("[data-chapter=research]").click();
  for (const topic of await page.locator(".topic").all()) {
    const views = topic.locator(".plate-controls button");
    for (let i = 1; i <= (await views.count()); i++) {
      await topic.locator(".specimen").press("Enter");
      await expect(views.nth(i % (await views.count()))).toHaveAttribute("aria-pressed", "true");
      await expect(topic.locator("[data-zoom]:visible")).toHaveCount(1);
    }
  }
  await page.locator("[data-chapter=blog]").click();
  await page.locator("[data-model=typewriter]").click();
  const search = page.getByRole("searchbox");
  await expect(search).toBeFocused();
  await search.fill("unknownzzzz");
  await expect(page.locator("[data-results] a:visible")).toHaveCount(0);
  await search.fill("");
  await expect(page.locator("[data-results] a").first()).toBeVisible();
});

test("without WebGL, navigation and the lamp still work", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (key: string, ...args: unknown[]) {
        return key.startsWith("webgl") ? null : Reflect.apply(get, this, [key, ...args]);
      },
    });
  });
  await page.goto("/");
  await page.locator("[data-chapter=projects]").click();
  await expect(page.locator("[data-machine] img")).toHaveAttribute("src", /dark-2/);
  await page.locator("[data-lamp]").click();
  await expect(page.locator("[data-machine] img")).toHaveAttribute("src", /light-2/);
  await expect(page.locator(".manipulate")).toBeHidden();
});
