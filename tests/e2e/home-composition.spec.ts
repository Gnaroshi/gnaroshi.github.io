import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { preferredPublicBlogRecords } from "../helpers/publicBlogInventory";

for (const [locale, prefix] of [["en", ""], ["ko", "/ko"]] as const) {
  test(`Home identity editions maintain text contrast (${locale})`, { tag: "@a11y" }, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${prefix}/`);
    for (const theme of ["dark", "light"]) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; }, theme);
      for (const button of await page.locator("[data-print-edition]").all()) {
        await button.click();
        expect((await new AxeBuilder({ page }).include(".identity-hero").withRules(["color-contrast"]).analyze()).violations).toEqual([]);
      }
    }
  });

  test(`Home leads from the introduction to projects and actual writing (${locale})`, async ({ page }) => {
    const hasPosts = preferredPublicBlogRecords(locale).some(post => post.stage === "substantive" && post.category !== "build-note");
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [1440, 1024, 900, 768, 390, 320]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 900 });
      await page.goto(`${prefix}/`);
      const hero = page.locator(".identity-hero");
      const desk = page.locator(".selected-work");
      const blog = page.locator(".home-notes");
      await expect(page.locator("main section")).toHaveCount(hasPosts ? 3 : 2);
      await expect(page.locator("main")).not.toContainText(/Match the symbols|Five notes|짝 맞추기|다섯 음/);
      await expect(blog).toHaveCount(hasPosts ? 1 : 0);
      await expect(desk.getByRole("heading", { level: 2 })).toBeInViewport();

      const layout = await page.evaluate(() => {
        const bounds = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const copy = bounds(".identity-hero h1");
        const art = bounds(".identity-hero__print-field");
        const index = bounds(".selected-work__index");
        const story = bounds("[data-work-panel]:not([hidden]) figure");
        const description = bounds("[data-work-panel]:not([hidden]) .selected-work__description");
        const headline = bounds(".identity-hero__headline");
        const heading = bounds(".selected-work__heading");
        return {
          gap: bounds(".selected-work").top - bounds(".identity-hero").bottom,
          x: heading.x - copy.x,
          artSeparate: art.left >= copy.right && (headline.right <= art.left || headline.top >= art.bottom),
          descriptionBelowIndex: description.top >= index.bottom,
          descriptionSeparate: description.right <= story.left || description.bottom <= story.top,
          projectBeside: story.left >= index.right,
          projectBelow: story.top >= index.bottom,
          footerGap: bounds(".site-footer").top - (document.querySelector(".home-notes") ?? document.querySelector(".selected-work"))!.getBoundingClientRect().bottom,
          overflow: document.documentElement.scrollWidth - innerWidth
        };
      });
      expect(layout.x).toBeCloseTo(0);
      expect(layout.gap).toBeCloseTo(0);
      expect(layout.artSeparate).toBe(true);
      expect(layout.descriptionBelowIndex).toBe(true);
      expect(layout.descriptionSeparate).toBe(true);
      expect(layout.overflow).toBeLessThanOrEqual(1);
      if (!hasPosts) expect(layout.footerGap).toBeCloseTo(32, 0);
      if (width >= 768) expect(layout.projectBeside).toBe(true);
      else expect(layout.projectBelow).toBe(true);

      await hero.locator('[data-print-edition="3"]').press("Enter");
      await expect(hero).toHaveAttribute("data-edition", "3");
      await expect(hero.locator("img")).toHaveCSS("transform", "none");
      await desk.getByRole("tab", {name:"PaperFlow"}).click();
      await expect(desk.getByRole("tabpanel").getByRole("heading")).toHaveText(/Details|자세히/);
      await expect(desk.getByRole("tabpanel").getByRole("link", {name:"PaperFlow"})).toHaveAttribute("href", `${prefix}/projects/paperflow/`);
    }
  });
}

test("loading the edition control does not push the projects down", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.request.get("/");
  const html = await response.text();
  await page.route("**/", route => route.fulfill({ response, body: html.replace(/<script\b[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g, "") }));
  await page.goto("/");
  const heading = page.locator(".selected-work h2");
  await expect(page.locator("[data-print-controls]")).toBeHidden();
  const initial = await heading.boundingBox();

  await page.unrouteAll();
  await page.reload();
  await expect(page.locator("[data-print-controls]")).toBeVisible();
  const interactive = await heading.boundingBox();
  expect(interactive!.y).toBeCloseTo(initial!.y);
});

test("mouse and touch pick editions while keyboard focus remains visible", async ({ page, browser, baseURL }) => {
  await page.goto("/");
  const swatch = page.locator('[data-print-edition="1"]');
  await swatch.click();
  await expect(swatch).toHaveCSS("outline-style", "none");
  await expect(page.locator(".interaction-pulse")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus-visible")).toHaveCSS("outline-style", "solid");

  const touch = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    const mobile = await touch.newPage();
    await mobile.goto("/ko/");
    await mobile.locator('[data-print-edition="1"]').tap();
    await expect(mobile.locator("[data-home-hero]")).toHaveAttribute("data-edition", "1");
    const menu = mobile.locator("[data-mobile-nav-trigger]");
    await menu.tap();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    expect(await menu.evaluate(element => getComputedStyle(element).getPropertyValue("-webkit-tap-highlight-color"))).toBe("rgba(0, 0, 0, 0)");
  } finally { await touch.close(); }
});
