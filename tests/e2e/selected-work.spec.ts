import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";

for (const prefix of ["", "/ko"]) {
  test(`the project index and scenario controls select real evidence ${prefix || "en"}`, async ({ page }) => {
    const assets = new Set<string>();
    page.on("request", request => {
      if (request.resourceType() === "image") assets.add(new URL(request.url()).pathname);
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${prefix}/`);
    const work = page.locator("[data-selected-work]");
    await work.scrollIntoViewIfNeeded();
    const panel = work.getByRole("tabpanel");
    const frame = panel.locator("[data-work-frame]:visible");
    const original = panel.locator("[data-work-original]");
    await expect.poll(() => [...assets].some(path => path.includes("arxiv-discovery-discovery-list"))).toBe(true);
    expect([...assets].some(path => /\/approved\/(arxiv-discovery-candidate-detail|paperflow-|gnaroshi-studio-)/.test(path))).toBe(false);

    const field = panel.locator(".selected-work__image");
    const initial = await field.boundingBox();
    const first = await frame.locator("img").evaluate((img: HTMLImageElement) => img.decode().then(() => img.currentSrc));
    await expect(original).toHaveAttribute("href", /discovery-list-\d+\.webp$/);
    const lastScreen = panel.locator("[data-work-screen]").last();
    await lastScreen.press("Enter");
    await expect(panel.locator('[data-work-screen][aria-pressed="true"]')).toHaveCount(1);
    await expect(original).toHaveAttribute("href", /candidate-detail-\d+\.webp$/);
    expect(await frame.locator("img").evaluate((img: HTMLImageElement) => img.decode().then(() => img.currentSrc))).not.toBe(first);
    expect(await field.boundingBox()).toEqual(initial);
    await expect(frame.locator("picture")).toHaveCSS("clip-path", "none");
    await expect(panel.locator("[data-work-caption]")).toContainText(/Demo data|데모 데이터/);

    const discovery = work.getByRole("tab", { name: "Arxiv Discovery" });
    const paperflow = work.getByRole("tab", { name: "PaperFlow" });
    await discovery.press("ArrowDown");
    await expect(paperflow).toBeFocused();
    await expect(paperflow).toHaveAttribute("aria-selected", "true");
    await expect(panel.getByRole("link", { name: "PaperFlow" })).toHaveAttribute("href", `${prefix}/projects/paperflow/`);
    await paperflow.press("End");
    await expect(original).toHaveAttribute("href", /gnaroshi-studio-candidate-review/);
    await expect(panel.locator("[data-work-caption]")).toContainText(/Demo data|데모 데이터/);
    await work.getByRole("tab", { name: "Gnaroshi Studio" }).press("Home");
    await expect(original).toHaveAttribute("href", /candidate-detail/);
    await expect(work.getByRole("tabpanel")).toHaveCount(1);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`the selected work gallery is accessible ${prefix || "en"} ${theme}`, { tag: "@a11y" }, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(`${prefix}/`);
      const work = page.locator("[data-selected-work]");
      for (const name of ["Arxiv Discovery", "PaperFlow", "Gnaroshi Studio"]) {
        await work.getByRole("tab", { name }).click();
        expect((await new AxeBuilder({ page }).include("[data-selected-work]").analyze()).violations).toEqual([]);
      }
    });
  }
}

test("project links and the first capture are available without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const work = page.locator("[data-selected-work]");
    await expect(work.locator("[data-work-frame]:visible img")).toHaveCount(1);
    await expect(work.getByRole("tab")).toHaveCount(0);
    await expect(work.locator("[data-work-choice]")).toHaveCount(3);
    await work.getByRole("link", { name: "PaperFlow", exact: true }).click();
    await expect(page).toHaveURL(/\/projects\/paperflow\/$/);
  } finally { await context.close(); }
});

test("touch can switch projects without a hover or drag affordance", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto("/ko/");
    const work = page.locator("[data-selected-work]");
    await expect(work.getByRole("tablist")).toHaveAttribute("aria-orientation", "horizontal");
    await work.getByRole("tab", { name: "PaperFlow" }).tap();
    await work.getByRole("tabpanel").locator("[data-work-screen]").last().tap();
    await expect(work.getByRole("tabpanel").locator("img:visible")).toHaveCount(1);
    await expect(work.getByRole("tabpanel").locator("img:visible")).toHaveAttribute("src", /apply-boundary/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  } finally { await context.close(); }
});

test("a slow or failed screenshot keeps the displayed frame and its original link", async ({ page }) => {
  let finish!: () => void;
  const requestHeld = new Promise<void>(resolve => { finish = resolve; });
  await page.route("**/*candidate-detail-*.*", async route => {
    await requestHeld;
    await route.abort();
  });
  await page.goto("/");
  const work = page.locator("[data-selected-work]");
  const panel = work.getByRole("tabpanel");
  const choices = panel.getByRole("group", { name: "Demo screens" });
  const original = panel.locator("[data-work-original]");
  const image = panel.locator("[data-work-frame]:visible img");
  const change = choices.getByRole("button", { name: "Inspect one paper" });
  expect((await choices.boundingBox())!.y).toBeLessThan((await image.boundingBox())!.y);

  try {
    await change.click();
    await expect(change).toHaveAttribute("data-loading", "");
    await expect(image).toHaveAttribute("src", /discovery-list/);
    await expect(original).toHaveAttribute("href", /discovery-list/);
    expect(await panel.getByRole("status").count()).toBe(0);
  } finally { finish(); }
  await expect(panel.getByRole("status")).toContainText("Could not load");
  await expect(image).toHaveAttribute("src", /discovery-list/);
  await page.unroute("**/*candidate-detail-*.*");
  await change.click();
  await expect(change).toHaveAttribute("aria-pressed", "true");
  await expect(original).toHaveAttribute("href", /candidate-detail/);
});

test("the screenshot visibly reveals on selection and rests without a render loop", { tag: "@visual-v3" }, async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  const work = page.locator("[data-selected-work]");
  await work.getByRole("tab", { name: "PaperFlow" }).click();
  const picture = work.locator("[data-work-frame]:visible picture");
  const reveal = await picture.evaluate(el => {
    const animation = el.getAnimations()[0]!;
    animation.pause();
    animation.currentTime = 0;
    const from = getComputedStyle(el).clipPath;
    animation.finish();
    const to = getComputedStyle(el).clipPath;
    return { from, to };
  });
  expect(reveal.from).not.toBe(reveal.to);
  await picture.locator("img").evaluate((image: HTMLImageElement) => image.decode());
  await expect(picture.locator("img")).toHaveAttribute("src", /plan-review/);
  const stats = await sharp(await picture.screenshot()).stats();
  expect(stats.channels[0]!.stdev).toBeGreaterThan(8);
  expect(await picture.evaluate(el => el.getAnimations().length)).toBe(0);
});
