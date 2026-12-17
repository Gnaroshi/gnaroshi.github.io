import { expect, test } from "@playwright/test";

for (const prefix of ["", "/ko"]) {
  for (const width of [1440, 1024, 768, 390, 320]) {
    test(`Home links to Research without displacing the About chapter: ${prefix || "en"} ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`${prefix}/`);
      const href = `${prefix}/research/`;
      const header = page.locator(".site-header");
      const desktop = header.locator(".desktop-nav");
      const navigation = desktop;
      const link = navigation.getByRole("link", { name: "Research", exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", href);
      await expect(navigation.getByRole("link", { name: "Projects", exact: true })).toBeVisible();
      await expect(page.locator(".site-footer").getByRole("link", { name: "Research", exact: true })).toHaveAttribute("href", href);
      await expect(page.locator("#research")).toBeHidden();
      await link.click();
      await expect(page).toHaveURL(new RegExp(prefix + "/#research$"));
      await expect(page.locator("#research")).toBeVisible();
      await expect(navigation.locator("[aria-current]")).toHaveText("Research");
      await page.goBack();
      await expect(page.locator("#about")).toBeVisible();
      await page.goForward();
      await expect(page.locator("#research")).toBeVisible();
    });
  }
}
