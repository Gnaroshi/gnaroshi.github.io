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
      const copy = (await page.locator(".identity-hero__copy").boundingBox())!;
      const image = (await page.locator(".identity-hero__art").boundingBox())!;
      expect(copy.x + copy.width <= image.x || copy.y + copy.height <= image.y, `${locale || "en"} at ${width}px`).toBe(true);
    }
  }
});

test("playground headings and controls share edges without moving on interaction", async ({ page }) => {
  for (const width of [1440, 768, 390, 320]) {
    for (const locale of ["", "/ko"]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${locale}/`);
      const heading = page.locator(".home-match__heading");
      const board = page.locator(".home-match__board");
      const signalHeading = page.locator(".signal-keys__heading");
      const pads = page.locator(".signal-keys__pads");
      const start = page.locator("[data-match-start]");
      const firstBox = (await heading.boundingBox())!;
      const secondBox = (await signalHeading.boundingBox())!;
      const boardBounds = (await board.boundingBox())!;
      const padsBounds = (await pads.boundingBox())!;
      expect(boardBounds.x).toBe(firstBox.x);
      expect(padsBounds.x).toBe(secondBox.x);
      expect(boardBounds.y - firstBox.y - firstBox.height).toBeCloseTo(padsBounds.y - secondBox.y - secondBox.height, 0);
      if (width >= 768) expect(Math.abs(firstBox.y - secondBox.y)).toBeLessThanOrEqual(1);
      else expect(secondBox.x).toBe(firstBox.x);

      await start.click();
      await page.locator("[data-match-tile]").nth(0).click();
      await page.locator("[data-match-tile]").nth(1).click();
      await page.locator("[data-note]").first().click();
      const updated = (await board.boundingBox())!;
      expect(updated.width).toBe(boardBounds.width);
      expect(updated.height).toBe(boardBounds.height);
      expect((await pads.boundingBox())!.width).toBe(padsBounds.width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
  }
});

test("pointer activation has no detached box while keyboard focus stays visible", async ({ page, browser }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const start = page.locator("[data-match-start]");
  await start.click();
  const tile = page.locator("[data-match-tile]").first();
  await expect(tile).toHaveCSS("outline-style", "none");
  await expect(page.locator(".interaction-pulse")).toHaveCount(0);
  await page.keyboard.press("Tab");
  const keyboardFocused = page.locator(":focus-visible");
  await expect(keyboardFocused).toHaveCount(1);
  await expect(keyboardFocused).toHaveCSS("outline-style", "solid");
  await expect(keyboardFocused).toHaveCSS("outline-width", "2px");

  const touch = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    const mobile = await touch.newPage();
    await mobile.goto(new URL("/ko/", page.url()).href);
    await mobile.locator("[data-print-next]").tap();
    await expect(mobile.locator("[data-home-hero]")).toHaveAttribute("data-edition", "1");
    const menu = mobile.locator("[data-mobile-nav-trigger]");
    await menu.tap();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    const highlight = await menu.evaluate(element => getComputedStyle(element).getPropertyValue("-webkit-tap-highlight-color"));
    expect(highlight).toBe("rgba(0, 0, 0, 0)");
    await expect(mobile.locator(".interaction-pulse")).toHaveCount(0);
  } finally { await touch.close(); }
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
