import { gotoPublicRoute } from "./compatibilityNavigation";
import { expect, test } from "@playwright/test";

test.describe("approved public media", () => {
  test("primary site identity keeps the full mascot face", async ({ page }) => {
    await gotoPublicRoute(page, "/");
    const mark = page.locator(".site-header__mark");
    await expect(mark).toHaveAttribute("src", "/media/identity/gnaroshi-site-mark-64.png");
    expect(await mark.evaluate((image: HTMLImageElement) => ({
      complete: image.complete,
      width: image.naturalWidth,
      height: image.naturalHeight,
      rendering: getComputedStyle(image).imageRendering,
    }))).toEqual({ complete: true, width: 64, height: 64, rendering: "auto" });

    const lowerFaceCoverage = await mark.evaluate((image: HTMLImageElement) => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      context.drawImage(image, 0, 0, 64, 64);
      const pixels = context.getImageData(0, 0, 64, 64).data;
      const background = [pixels[0], pixels[1], pixels[2]];
      let active = 0;
      let sampled = 0;
      for (let y = 32; y < 58; y += 1) {
        for (let x = 12; x < 52; x += 1) {
          const offset = (y * 64 + x) * 4;
          const distance = Math.abs(pixels[offset] - background[0]) + Math.abs(pixels[offset + 1] - background[1]) + Math.abs(pixels[offset + 2] - background[2]);
          sampled += 1;
          if (distance > 45) active += 1;
        }
      }
      return active / sampled;
    });
    expect(lowerFaceCoverage).toBeGreaterThanOrEqual(0.5);
  });

  for (const route of ["/", "/ko/"]) {
    test(`${route} renders a compact introduction and real project evidence`, async ({ page }) => {
      await gotoPublicRoute(page, route);
      await expect(page.locator("[data-machine] :is(canvas, img):visible").first()).toBeVisible();
      await page.locator("[data-chapter=projects]").click();
      await expect(page.locator(".gallery figure:visible figcaption")).toContainText(/Demo data|데모 데이터/);
      const images = page.locator(".gallery figure:visible img");
      await images.first().scrollIntoViewIfNeeded();
      await images.first().evaluate((image: HTMLImageElement) => image.decode());
      await expect(images).toHaveCount(1);
      for (let index = 0; index < await images.count(); index += 1) {
        const image = images.nth(index);
        await expect(image).toHaveAttribute("width", /\d+/);
        await expect(image).toHaveAttribute("height", /\d+/);
        expect(await image.evaluate((item: HTMLImageElement) => item.complete && item.naturalWidth > 0)).toBe(true);
      }
    });
  }

  for (const [route, localeSuffix] of [["/research/", "-en"], ["/ko/research/", "-ko"]] as const) {
    test(`${route} renders one concrete scene and two locale-matched diagrams`, async ({ page }) => {
      await gotoPublicRoute(page, route);
      await expect(page.locator(".research-theme__media .evidence-inspector picture > img")).toHaveCount(3);
      await expect(page.locator('.evidence-inspector picture source[srcset*="research-vla-task"]')).toHaveCount(2);
      await expect(page.locator(`.evidence-inspector picture source[srcset*="efficient-execution${localeSuffix}"]`)).toHaveCount(2);
      await expect(page.locator(`.evidence-inspector picture source[srcset*="research-workflow${localeSuffix}"]`)).toHaveCount(2);
      await expect(page.locator(".research-theme__media figcaption")).toHaveCount(3);
      await expect(page.locator(".research-theme__media figcaption").first()).toContainText(route.startsWith("/ko/") ? "생성한 개념 장면" : "Generated concept scene");
      await expect(page.locator(".research-theme__media figcaption").nth(1)).toContainText(route.startsWith("/ko/") ? "기술 도식" : "Technical diagram");
      await expect(page.locator(".media-zoom__actions > a")).toHaveCount(0);
      await expect(page.locator(".media-zoom__dialog footer a")).toHaveCount(3);
    });
  }

  for (const route of ["/projects/", "/ko/projects/"]) {
    test(`${route} renders selected evidence and approved featured-app screenshots`, async ({ page }) => {
      await gotoPublicRoute(page, route);
      await expect(page.locator('.selected-project picture, main [src*="project-gnaroshi-"]')).toHaveCount(0);
      await expect(page.locator(".featured-app picture img")).toHaveCount(3);
      await expect(page.locator(".featured-app template")).toHaveCount(6);
      await expect(page.locator('.featured-app [data-walkthrough-screen][data-active="true"] picture img')).toHaveCount(3);
      for(const screen of await page.locator('.featured-app [data-walkthrough-screen][data-active="true"]').all())await expect(screen).toHaveAttribute("aria-hidden", "false");
      await expect(page.locator(".featured-app__figure figcaption")).toHaveCount(3);
      await expect(page.locator(".selected-project h3 a")).toHaveCount(2);
    });
  }

  for (const route of ["/projects/gnaroshi-vla/", "/projects/gnaroshi-dev/", "/ko/projects/gnaroshi-vla/", "/ko/projects/gnaroshi-dev/"]) {
    test(`${route} renders project-specific evidence`, async ({ page }) => {
      await gotoPublicRoute(page, route);
      await expect(page.locator('main [src*="project-gnaroshi-"]')).toHaveCount(0);
      await expect(page.locator(route.includes("gnaroshi-vla") ? "#project-evidence dl" : "#project-evidence .system-diagram")).toBeVisible();
    });
  }

  test("empty evidence-gated routes do not gain decorative media", async ({ page }) => {
    for (const route of ["/blog/", "/growth/", "/queue/", "/reviews/", "/implementations/", "/graph/", "/week/"]) {
      await gotoPublicRoute(page, route);
      const populatedBlog = route === "/blog/" && await page.locator(".writing-index li").count() > 0;
      if (populatedBlog) {
        await expect(page.locator('.chapter-object[href="/#blog"] img[alt=""]')).toHaveCount(1);
      }
      await expect(page.locator("main picture, main img"), route).toHaveCount(populatedBlog ? 1 : 0);
    }
  });

  test("aria-hidden containers never retain meaningful image alternatives", async ({ page }) => {
    for (const route of ["/", "/research/", "/projects/", "/ko/", "/ko/research/", "/ko/projects/"]) {
      await gotoPublicRoute(page, route);
      const contradictions = await page.locator('[aria-hidden="true"] img').evaluateAll((images) => images.filter((image) => Boolean(image.getAttribute("alt")?.trim())).length);
      expect(contradictions, route).toBe(0);
    }
  });
});
