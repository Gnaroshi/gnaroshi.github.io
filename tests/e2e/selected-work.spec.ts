import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";

for (const prefix of ["", "/ko"]) {
  test(`the terminal stays under the pointer through every application ${prefix || "en"}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(prefix + "/#projects");
    const terminal = page.locator("[data-model=terminal]");
    await expect(terminal).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 430, 781, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const positions = await terminal.evaluate((button) =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-app-index]"), (item) => {
          item.click();
          const icon = button.getBoundingClientRect();
          const link = document.querySelector(".app-heading:not([hidden]) a")!.getBoundingClientRect();
          return [icon.x, icon.y + scrollY, link.x, link.y + scrollY];
        }),
      );
      expect(positions.length).toBeGreaterThan(1);
      for (const point of positions) expect(point, String(width)).toEqual(positions[0]);
    }
  });

  test(`terminal, keyboard, screenshots and details stay in sync ${prefix || "en"}`, async ({ page }) => {
    const assets: string[] = [];
    page.on("request", (r) => {
      if (r.resourceType() === "image") assets.push(r.url());
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(prefix + "/");
    expect(assets.some((url) => url.includes("/approved/"))).toBe(false);
    await page.locator("[data-chapter=projects]").click();
    const computer = page.locator("[data-model=terminal]");
    const title = page.locator(".app-heading:visible h3");
    const visible = page.locator(".gallery article:visible");
    const image = visible.locator("img");
    const apps = page.locator("[data-app-index]");
    await expect(apps).toHaveCount(7);
    for (const app of await apps.all()) {
      await expect(app).toHaveAttribute("aria-pressed", "true");
      await expect(title).toHaveText((await app.innerText()).trim());
      await expect(page.locator(".app-heading:visible a")).toHaveAttribute(
        "href",
        (await app.getAttribute("href"))!,
      );
      await expect(visible.locator("figcaption")).toContainText(/Demo data|데모 데이터/);
      await computer.press("Enter");
    }
    await expect(title).toHaveText("PaperFlow");
    await apps.first().press("ArrowDown");
    await expect(apps.nth(1)).toBeFocused();
    await expect(title).toHaveText("Gnaroshi Studio");
    await apps.nth(1).press("End");
    await expect(apps.last()).toBeFocused();
    await apps.last().press("Home");
    await expect(apps.first()).toBeFocused();
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((el: HTMLImageElement) => el.decode());
    const initial = await image.boundingBox();
    const last = visible.locator("[data-frame]").last();
    await last.press("Enter");
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await expect(image).toHaveAttribute("src", /apply-boundary/);
    expect(await image.boundingBox()).toEqual(initial);
    await visible.locator("[data-zoom]").click();
    await expect(page.getByRole("dialog").locator("img")).toHaveAttribute("src", /apply-boundary/);
    await page.keyboard.press("Escape");
    await expect(visible.locator("[data-zoom]")).toBeFocused();
  });
  for (const theme of ["light", "dark"]) {
    test(
      `selected gallery remains accessible ${prefix || "en"} ${theme}`,
      { tag: "@a11y" },
      async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
        await page.goto(prefix + "/#projects");
        for (const name of ["Arxiv Discovery", "PaperFlow", "Gnaroshi Studio"]) {
          await page.getByRole("button", { name, exact: true }).click();
          expect((await new AxeBuilder({ page }).include(".software").analyze()).violations).toEqual([]);
        }
      },
    );
  }
}

test("no script: projects link to the full catalog and real captures", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("[data-machine] img")).toBeVisible();
    await page.locator("[data-chapter=projects]").click();
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.locator('main a[href$="/projects/paperflow/"]').first()).toBeVisible();
    await expect(page.locator("main img[src*='/approved/']").first()).toBeAttached();
  } finally {
    await context.close();
  }
});

test("touch can switch projects and frames", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    viewport: { width: 360, height: 800 },
  });
  try {
    const page = await context.newPage();
    await page.goto("/ko/");
    await page.locator("[data-chapter=projects]").tap();
    await page.locator("[data-model=terminal]").tap();
    await expect(page.locator(".app-heading:visible h3")).toHaveText("Gnaroshi Studio");
    await page.locator("[data-app-index]").first().tap();
    await page.locator(".gallery article:visible [data-frame]").last().tap();
    await expect(page.locator(".gallery figure:visible img")).toHaveAttribute("src", /apply-boundary/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
      0,
    );
  } finally {
    await context.close();
  }
});

test("a failed capture retains the previous screen, caption and enlargement until retry", async ({
  page,
}) => {
  let finish!: () => void;
  const hold = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route("**/*apply-boundary-*.*", async (route) => {
    await hold;
    await route.abort();
  });
  await page.goto("/#projects");
  const panel = page.locator(".gallery article:visible");
  const image = panel.locator("img");
  const change = panel.locator("[data-frame]").last();
  const original = panel.locator("[data-zoom]");
  try {
    await change.click();
    await expect(change).toHaveAttribute("aria-busy", "true");
    await expect(image).toHaveAttribute("src", /plan-review/);
    await expect(original).toHaveAttribute("data-zoom", /plan-review/);
  } finally {
    finish();
  }
  await expect(panel.getByRole("status")).toContainText("Could not load");
  await expect(image).toHaveAttribute("src", /plan-review/);
  await page.unroute("**/*apply-boundary-*.*");
  await change.click();
  await expect(change).toHaveAttribute("aria-pressed", "true");
  await expect(original).toHaveAttribute("data-zoom", /apply-boundary/);
});

test("the revealed capture paints and comes to rest", async ({ page }) => {
  await page.goto("/#projects");
  const picture = page.locator(".gallery figure:visible");
  await picture.scrollIntoViewIfNeeded();
  await picture.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  const stats = await sharp(await picture.screenshot({ animations: "disabled" })).stats();
  expect(stats.channels[0]!.stdev).toBeGreaterThan(8);
  await expect.poll(() => picture.evaluate((el) => el.getAnimations().length)).toBe(0);
});
