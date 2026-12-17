# Isolated home studies

December 17, 2026. Six opt-in homepages, not a redesign of the production routes.
The production baseline opens on a framed color edition and a three-item gallery.
The common constraint here is keeping identity, direct project access and About reachable even without animation.

| Study | Desktop | Narrow screens |
| --- | --- | --- |
| Pick & Place | Articulated arm selects and lifts app blocks; rotate the bench | Fit the whole bench above the project strip |
| Dusk OS | Pixel skyline, movable windows and app launcher | One window plus dock, no precise drag required |
| Offset | Print cover, colored ink screens and project spreads | Stack artwork and copy, keep page turn controls |
| Afterimage | Particle portrait morphs into an app icon; pointer displaces points | Tap the filmstrip; poster fallback |
| Keyset | Physical shortcut pad with an embedded display, project keys and stage selector | Full-width rubber controls, no hardware keyboard needed |
| Skylight | Four chapter parcels above an editorial spread | Permanent four-link strip, followed by the workbench and current chapter |

References checked Dec 15: [Bruno Simon](https://bruno-simon.com/) for spatial navigation without requiring a game; [Codrops](https://tympanus.net/codrops/category/tutorials/) for the 2026 procedural shader, canvas and pointer studies; [Josh Comeau](https://www.joshwcomeau.com/) and [Maggie Appleton](https://maggieappleton.com/) for legible direct destinations. These were document/implementation references, not device benchmarks. Poolsuite returned a JS placeholder; no interaction was verified there. No third-party art or research evidence was copied. Local Fontsource Latin subsets ship with their licenses.

Build from the repository root with Node 24. The preview contains its own noindex HTML, assets and provenance. Only publish that subtree over the verified Pages artifact. Preserve the root homepage, feed, sitemap, provenance and prior asset paths. Check git diff and independent website and preview commits before and after. A subsequent full website release may intentionally retire this temporary overlay.

## Local verification and publication

Use the exact public feed and Node 24. Run `npm ci`, `npm run build`, `npm run studies:build`, then `npm run studies:check`. Playwright Chromium is required for actual catalog captures. `npm run studies:preview` prints the local comparison URL. The preview server combines two isolated outputs in a disposable directory, not the checkout. The site command `npm run check` checks both sets of source files and syncs the canonical feed collection types.

The study build uses `WEBSITE_COMMIT`, `CONTENT_FEED_COMMIT`, and `BUILD_TIMESTAMP` for a scoped release. The catalog is public and unlisted, not access-controlled. URLs live under `/homepage_test/{1..6}/` and `/homepage_test/ko/{1..6}/`. Static links to the root retain their normal behavior.

Study 6 opens on About. Append `research/`, `projects/` or `blog/` for the other chapters. All four are static destinations; the enhanced navigation updates the active spread, history and model together without reloading the scene. Its blog uses the website's public collection and translation rules. Article and individual project links retain their production destinations. The pre-study production source is preserved on `backup/homepage-2026-12-17`.

Skylight uses an original text-to-image sky, generated without reference files. Neither the supplied wallpapers nor rejected drafts are distributed. The 1672 × 941 raster was sampled onto a 960 × 540 pixel grid and exported in integer steps up to 7680 × 4320, not generated natively at 8K. A responsive picture selects just one WebP. During packaging the actual Three.js arm is rendered to four transparent posters for first paint and no-WebGL browsers.

Use the normal deployment lock, clean input checkouts and host protections from [deployment](deployment.md). Instead of replacing the root, stage **only** `artifacts/homepage_test/` from the verified study revision at `homepage_test/` in the isolated deployment checkout. Do not publish the staging tree or other artifacts. Verify no unrelated diff, the original root build-info, sitemap, both homepages and all twenty preview pages. To retire only this overlay, revert its artifact commit in a fresh Pages checkout and verify the path-limited diff.

Three.js is imported only on studies 1 and 6 in this separate build. It batches rigid parts and stops rendering at rest. The pixel skyline redraws on demand. The portrait samples the local mark and icons once per subject, with a smaller sample count on phones. All execution stays local. The primary website never requests these bundles.
