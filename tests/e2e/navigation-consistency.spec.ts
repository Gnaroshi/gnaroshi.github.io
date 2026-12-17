import { gotoPublicRoute } from "./compatibilityNavigation";
import { expect, test } from "@playwright/test";
import { englishQaRoutes, koreanQaRoutes } from "./qa-routes";
import { getPrimaryNavigation, getUtilityNavigation } from "../../src/i18n/routes";

test("primary and utility navigation capability snapshots are stable across every route and locale", async ({ page }) => {
  for (const [locale, routes] of [["en", englishQaRoutes], ["ko", koreanQaRoutes]] as const) {
    for (const route of routes) {
      await gotoPublicRoute(page, route === "/404" ? "/404.html" : route);
      if (route === "/404") {
        // GitHub Pages serves one locale-detecting 404 document for every unknown path.
        // It intentionally uses minimal chrome so a Korean unknown URL never shows English navigation.
        await expect(page.locator(".site-header")).toHaveCount(0);
        await expect(page.locator('[data-not-found-locale="en"] .not-found-links a')).toHaveCount(3);
        continue;
      }
      await expect(page.locator(".site-header")).toHaveCount(1);
      const expected = [...getPrimaryNavigation("en"), ...getUtilityNavigation("en")]
        .map((item) => item.href.replace(/\/$/, "") || "/");
      const desktop = await page.locator(".desktop-nav [data-nav-href]").evaluateAll((items) => items.map((item) => item.getAttribute("data-nav-href")));
      const utility = await page.locator(".utility-nav [data-nav-href]").evaluateAll((items) => items.map((item) => item.getAttribute("data-nav-href")));
      const normalized = [...desktop, ...utility].map((href) => String(href).replace(/^\/ko(?=\/|$)/, "").replace(/\/$/, "") || "/");
      expect(normalized, `${locale} ${route}`).toEqual(expected);

      // The home workbench keeps its links visible on a second row instead of a drawer.
      if (await page.locator(".workbench").count()) {
        await page.setViewportSize({width: 360, height: 800});
        await expect(page.locator(".paths a:visible")).toHaveCount(desktop.length);
        await page.setViewportSize({width: 1280, height: 800});
        continue;
      }
      const mobile = await page.locator("[data-mobile-nav-panel] [data-nav-href]").evaluateAll((items) => items.map((item) => item.getAttribute("data-nav-href")));
      expect(mobile.map((href) => String(href).replace(/^\/ko(?=\/|$)/, "").replace(/\/$/, "") || "/"), `${locale} ${route} mobile`).toEqual(expected);
    }
  }
});
