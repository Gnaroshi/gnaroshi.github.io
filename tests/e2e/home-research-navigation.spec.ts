import { expect, test } from "@playwright/test";

for (const prefix of ["", "/ko"]) {
  for (const width of [1440, 1024, 768, 390, 320]) {
    test(`Home links to Research without adding a research section: ${prefix || "en"} ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`${prefix}/`);
      const href = `${prefix}/research/`;
      const header = page.locator(".site-header");
      const desktop = header.locator(".desktop-nav");
      let navigation = desktop;
      if (!await desktop.isVisible()) {
        await header.locator("[data-mobile-nav-trigger]").click();
        navigation = header.locator("[data-mobile-nav-panel] nav");
      }
      const link = navigation.getByRole("link", { name: "Research", exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", href);
      await expect(navigation.getByRole("link", { name: "Projects", exact: true })).toBeVisible();
      await expect(page.locator(".site-footer").getByRole("link", { name: "Research", exact: true })).toHaveAttribute("href", href);
      await expect(page.locator('main a[href$="/research/"], main a[href*="/research/#"], main .home-research')).toHaveCount(0);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      await expect(page.locator("main h1")).toBeVisible();
    });
  }
}
