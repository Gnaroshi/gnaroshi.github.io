# Workbench homepage

The public entries are `/` and `/ko/`. HomeView uses the same factual profile, navigation capabilities, locale links, structured data and provenance as the rest of the website. Chapter links have full-page hrefs for no-script use. In-page navigation records the chapter hash, not a new canonical URL. The standalone sections, article and project routes remain independent.

- Navigation order matches the numbered blocks. About, Research and Projects are permanent. Blog requires a public post. Extra destinations such as Reading remain regular links, not robot controls.
- The dark-first lamp reads the shared theme preference. The robot renders on input and resize, then sleeps. An unavailable or lost WebGL context leaves the poster, links and lamp operable.
- The nine smaller objects use local turntable sheets. Drag rotates; activation opens public profile tools, advances a schematic, selects another application or searches published posts. The vCard includes only public profile facts and links. No CV file is imported.
- The 24 WebP assets under `public/sky/` come from the verified preview artifact `daea9d9`. Their Three.js production sources and rendering scripts are preserved on `backup/design-studies-2026-12-17` at `aa68fdc`. The old site and the complete deployment snapshot are on `backup/homepage-2026-12-17` and `backup/pages-before-skylight-2026-12-17`. Do not publish preview indexes as production routes.
- Run the repository checks and Playwright suites before release. Check Home with and without WebGL, both locales, reduced motion, chapter changes through history, and narrow portrait layouts. The route budget counts entry scripts, not the on-demand renderer; inspect its network cost separately.
