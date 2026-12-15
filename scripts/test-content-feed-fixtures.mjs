import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createBlogDiscoveryFixture } from "./lib/blog-discovery-fixture.mjs";
import { createPaperDiscoveryFixture } from "./lib/paper-discovery-fixture.mjs";

const contractRoot = resolve(process.env.CONTENT_FEED_CONTRACT_PATH || "../gnaroshi-content-feed");
// Derived feeds live in the OS temp directory, outside their source checkout.
const fixtureCommit = execFileSync("git", ["-C", contractRoot, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const valid = ["bootstrap-empty", "one-english-blog", "one-korean-blog", "translated-blog-pair", "partial-blog-pair", "translated-paper-pair", "one-paper-multiple-sessions", "one-simple-public-review", "one-rich-review", "one-implementation", "valid-graph"];
const invalid = ["invalid-dangling-graph-edge", "invalid-manifest-count", "invalid-activity-mismatch", "invalid-build-note-metric", "private-leak", "unhashed-asset"];

function run(command, args, fixture, expectSuccess, extraEnv = {}) {
  const feedPath = resolve(contractRoot, "fixtures", fixture);
  console.log(`[content-feed] ${fixture}: ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd: resolve("."), encoding: "utf8", env: { ...process.env, CONTENT_FEED_PATH: feedPath, CONTENT_FEED_CONTRACT_PATH: contractRoot, CONTENT_FEED_COMMIT: fixtureCommit, ...extraEnv } });
  if ((result.status === 0) !== expectSuccess) {
    throw new Error(`${fixture}: expected ${expectSuccess ? "success" : "failure"}\n${result.stdout}\n${result.stderr}`);
  }
}

run(process.execPath, ["--test", "scripts/lib/public-tone-structure.test.mjs"], "bootstrap-empty", true);
run(process.execPath, ["--test", "scripts/lib/blog-discovery.test.mjs"], "bootstrap-empty", true);
const discoveryFixture = createBlogDiscoveryFixture(contractRoot);
const paperFixtures = [];
try {
paperFixtures.push(createPaperDiscoveryFixture(contractRoot, "korean-only"));
paperFixtures.push(createPaperDiscoveryFixture(contractRoot, "mixed"));
for (const fixture of valid) run(process.execPath, ["scripts/content-feed-check.mjs"], fixture, true);
for (const fixture of invalid) run(process.execPath, ["scripts/content-feed-check.mjs"], fixture, false);
for (const fixture of [...valid, discoveryFixture.directory, ...paperFixtures.map((item) => item.directory)]) {
  run("npm", ["run", "build"], fixture, true);
  run(process.execPath, ["scripts/check-links.mjs"], fixture, true);
  if (fixture === "bootstrap-empty" || fixture === "one-korean-blog") {
    run(process.execPath, ["scripts/check-public-tone.mjs"], fixture, true);
    // The first public post changes global navigation even when only KO has content.
    // Verify the selected fixture, not a stale default .content-feed checkout.
    run("npx", ["playwright", "test", "tests/e2e/production-smoke.spec.ts", "tests/e2e/navigation-consistency.spec.ts", "tests/e2e/empty-states.spec.ts"], fixture, true, {
      PLAYWRIGHT_USE_EXISTING_BUILD: "1"
    });
    run("npx", ["playwright", "test", "tests/e2e/interaction-audit.spec.ts", "--grep", "theme, locale, and mobile-menu controls preserve observable state"], fixture, true, {
      PLAYWRIGHT_USE_EXISTING_BUILD: "1"
    });
  }
  if (fixture === "one-english-blog") {
    const html = readFileSync("dist/blog/english-only/index.html", "utf8");
    if (html.includes('hreflang="ko"') || existsSync("dist/ko/blog/english-only/index.html")) throw new Error("English-only post received a fabricated Korean alternate");
    if (!html.includes("This page has no Korean translation.") || !html.includes('class="language-switcher__fallback"')) throw new Error("English-only post is missing an on-request translation fallback");
    if (html.includes('title="Translation unavailable"')) throw new Error("English-only post relies on a hover-only translation explanation");
    run("npx", ["playwright", "test", "tests/e2e/translation-fallback.spec.ts"], fixture, true, {
      TRANSLATION_FIXTURE_LOCALE: "en",
      PLAYWRIGHT_USE_EXISTING_BUILD: "1"
    });
  }
  if (fixture === "one-korean-blog") {
    if (!existsSync("dist/ko/blog/korean-only/index.html")) throw new Error("Korean-only post route was not built");
    const html = readFileSync("dist/ko/blog/korean-only/index.html", "utf8");
    if (!html.includes("영어 번역이 없는 글입니다.") || !html.includes('class="language-switcher__fallback"')) throw new Error("Korean-only post is missing an on-request translation fallback");
    run("npx", ["playwright", "test", "tests/e2e/translation-fallback.spec.ts"], fixture, true, {
      TRANSLATION_FIXTURE_LOCALE: "ko",
      PLAYWRIGHT_USE_EXISTING_BUILD: "1"
    });
  }
  if (fixture === "translated-blog-pair") {
    const html = readFileSync("dist/blog/renamed-english/index.html", "utf8");
    if (!html.includes('hreflang="ko"') || !html.includes("/ko/blog/renamed-korean/")) throw new Error("Translated post pair is missing its real hreflang");
    if (!existsSync("dist/blog/old-english-slug/index.html")) throw new Error("Renamed post alias redirect was not built");
    if (!readFileSync("dist/blog/old-english-slug/index.html", "utf8").includes('content="noindex, follow"')) throw new Error("Blog alias redirect is indexable");
  }
  if (["one-english-blog", "one-korean-blog", "translated-blog-pair", "partial-blog-pair", discoveryFixture.directory].includes(fixture)) {
    run("npx", ["playwright", "test", "tests/e2e/blog-discovery.spec.ts"], fixture, true, {
      PLAYWRIGHT_USE_EXISTING_BUILD: "1",
      BLOG_DISCOVERY_FIXTURE: fixture === discoveryFixture.directory ? "1" : ""
    });
  }
  const paperFixture = paperFixtures.find((item) => item.directory === fixture);
  if (paperFixture) {
    run("npx", ["playwright", "test", "tests/e2e/paper-discovery.spec.ts"], fixture, true, {
      PLAYWRIGHT_USE_EXISTING_BUILD: "1",
      PAPER_DISCOVERY_FIXTURE: paperFixture.mode
    });
  }
  if (fixture === "one-paper-multiple-sessions") {
    if (!existsSync("dist/papers/old-paper-slug/index.html")) throw new Error("Renamed paper alias redirect was not built");
    if (!readFileSync("dist/papers/old-paper-slug/index.html", "utf8").includes('content="noindex, follow"')) throw new Error("Paper alias redirect is indexable");
  }
  if (fixture === "translated-paper-pair") {
    const html = readFileSync("dist/papers/paper-pair-english/index.html", "utf8");
    if (!html.includes('hreflang="ko"') || !html.includes("/ko/papers/paper-pair-korean/")) throw new Error("Translated paper pair is missing its real hreflang");
    if (!existsSync("dist/ko/papers/old-korean-paper-slug/index.html")) throw new Error("Korean paper alias redirect was not built");
    for (const legacy of ["formula", "exam/live"]) {
      const redirect = readFileSync(`dist/papers/paper-pair-english/${legacy}/index.html`, "utf8");
      if (!redirect.includes('content="noindex, follow"') || !redirect.includes("/papers/paper-pair-english/")) throw new Error(`Retired per-paper ${legacy} does not preserve its existing note route`);
    }
    run("npx", ["playwright", "test", "tests/e2e/interaction-audit.spec.ts", "--grep", "Paper collection excludes reading coaching|Paper legacy learning routes preserve notes", "--workers", "1"], fixture, true, {
      PLAYWRIGHT_USE_EXISTING_BUILD: "1"
    });
  }
  if (fixture === "one-rich-review") {
    run("npx", ["playwright", "test", "tests/e2e/populated-paper-nav.spec.ts"], fixture, true, {
      PAPER_NAV_POPULATED: "true",
      PLAYWRIGHT_USE_EXISTING_BUILD: "1"
    });
    run("npx", ["playwright", "test", "tests/e2e/interaction-audit.spec.ts", "--grep", "Paper collection excludes reading coaching|Paper legacy learning routes preserve notes", "--workers", "1"], fixture, true, {
      PLAYWRIGHT_USE_EXISTING_BUILD: "1"
    });
  }
}
console.log(`[content-feed] ${valid.length + 1 + paperFixtures.length} valid website builds and ${invalid.length} rejection fixtures passed`);
} finally {
  discoveryFixture.dispose();
  for (const fixture of paperFixtures) fixture.dispose();
}
