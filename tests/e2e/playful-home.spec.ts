import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const prefix of ["", "/ko"]) {
  test(`print editions and six-tile game work at 320px ${prefix}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => { Math.random = () => .999999; });
    await page.goto(`${prefix}/`);
    const hero = page.locator("[data-home-hero]");
    const bounds = await hero.boundingBox();
    await page.locator('[data-print-edition="3"]').press("Enter");
    await expect(hero).toHaveAttribute("data-edition", "3");
    await expect(hero.locator("img")).toHaveCSS("transform", "none");
    expect(await hero.boundingBox()).toEqual(bounds);
    await page.locator("[data-print-next]").click();
    await expect(hero).toHaveAttribute("data-edition", "0");

    const tiles = page.locator("[data-match-tile]");
    await page.locator("[data-match-start]").click();
    await expect(tiles.first()).toBeFocused();
    await tiles.nth(0).press("Enter");
    await tiles.nth(2).press("Enter");
    await expect(tiles.nth(2)).toHaveAttribute("data-tile-state", "closed");
    for (let index = 0; index < 6; index++) await tiles.nth(index).press("Enter");
    await expect(page.locator('[data-tile-state="matched"]')).toHaveCount(6);
    await expect(page.locator("[data-match-score]")).toContainText("4");
    await page.locator("[data-match-start]").click();
    await expect(page.locator('[data-tile-state="matched"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });

  test(`mascot, puzzle and instrument are accessible ${prefix}`, { tag: "@a11y" }, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(`${prefix}/`);
      await page.locator("[data-print-next]").click();
      await page.locator("[data-match-start]").click();
      await page.locator("[data-note]").first().click();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
}

test("sound is opt-in, drives the active keys, and can stop", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toggle = page.locator("[data-signal-toggle]");
  await expect(toggle).toBeDisabled();
  for (const pad of await page.locator("[data-note]").all()) await pad.press("Space");
  await expect(toggle).toBeEnabled();
  await expect(page.locator("[data-sounding]")).toHaveCount(0);
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.locator("[data-sounding]").count(), {intervals:[20, 30, 50]}).toBe(1);
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-sounding]")).toHaveCount(0);
});

test("the hero keeps the name and the illustration in separate space", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    for (const locale of ["", "/ko"]) {
      await page.goto(`${locale}/`);
      const title = (await page.locator(".identity-hero h1").boundingBox())!;
      const image = (await page.locator(".identity-hero__art img").boundingBox())!;
      expect(title.x + title.width <= image.x || image.y + image.height <= title.y, `${locale || "en"} at ${width}px`).toBe(true);
    }
  }
});

test("without JavaScript home still introduces its owner", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("[data-print-controls]")).toBeHidden();
    await expect(page.locator("[data-match]")).toBeHidden();
    await expect(page.locator("[data-signal-keys]")).toBeHidden();
    await page.getByRole("link", { name: "About me" }).click();
    await expect(page.locator("#flowvla")).toBeVisible();
  } finally { await context.close(); }
});
