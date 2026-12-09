import { expect, test } from "@playwright/test";

for (const [prefix, name] of [["", "Mingyu Jung"], ["/ko", "정민규"]] as const) {
  test(`Home leads to the public academic profile ${prefix || "en"}`, async ({ page }) => {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 360, height: 800 }]) {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${prefix}/`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
      const hero = page.locator(".identity-hero");
      await expect(hero.locator("figcaption a").first()).toBeVisible();
      await expect(hero.locator("figcaption a").last()).toContainText("CC BY 4.0");
      await expect(hero.locator("picture img")).toHaveAttribute("alt", /UR5e/);
      const action = hero.locator(".identity-hero__actions a");
      await action.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(`${prefix}/about/$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
      await expect(page.locator("main a[href*='.pdf'], main a[href^='mailto:'], main a[href^='tel:']")).toHaveCount(0);
      await expect(page.locator(".profile-papers > li")).toHaveCount(2);
      await expect(page.locator("#flowvla")).toContainText(/CoRL 2026 · (Accepted|채택)/);
      await expect(page.locator("#battery-rul")).toContainText(/\(2027\) · (Published online|온라인 게재) 2026/);
      await page.locator(".about-contents a[href='#education']").click();
      await expect(page.locator("#education")).toBeFocused();
      await expect(page.locator(".about-contents [aria-current]")).toHaveCount(1);
      expect(await page.locator("#education").evaluate(element => element.getBoundingClientRect().top)).toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      await page.goto(`${prefix}/about/#flowvla`);
      await expect(page.locator("#flowvla")).toBeFocused();
    }
  });
}
