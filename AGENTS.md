# AGENTS.md

This repository is the presentation layer for `https://gnaroshi.dev`, a personal academic homepage, research blog, and public paper-reading record.

It is not a canonical authoring repository. Public blog and paper data must come only from `Gnaroshi/gnaroshi-content-feed`.

## Read First

Before structural changes, read:

- `docs/architecture.md`
- `docs/content-import.md`
- `docs/deployment.md`
- `docs/release-integrity.md`
- `docs/rollback.md`
- `docs/local-development.md`
- `docs/design.md`
- `docs/i18n.md`
- `docs/i18n-terminology.md`
- `docs/public-voice.md`
- `docs/technical-hardening-report.md`
- `docs/route-budget-report.md`
- `docs/public-system-workflow.md`
- `docs/public-page-visual-checklist.md`
- `docs/ui-ux-audit-2026-07-12.md`
- `docs/site-identity.md`
- `docs/projects-content-model.md`
- `docs/projects-editorial-rules.md`
- `docs/projects-tech-stack.md`
- `docs/interaction-motion.md`

## Stack

- Astro 7 static output
- TypeScript
- MDX imported from the public feed
- React only for interactive presentation islands
- Plain CSS and tokens in `src/styles/tokens.css`
- GitHub Pages from locally built static output on `gh-pages:/`; repository Actions are disabled

There is no backend, database, OAuth, authoring CLI, AI client, or private content checkout in this repository.

## Commands

```bash
npm run content:pull
npm install
npm run dev
npm run build
npm run preview
npm run check
npm run content:check
npm run test:e2e
npm run test:a11y
npm run test:smoke
npm run test:visual
npm run test:feed-contract
npm run test:performance
npm run media:check
npm run check:project-readiness
npm run check:project-copy
npm run check:i18n
npm run check:launch-content
npm run check:links
npm run check:links:external
```

- `content:pull`: clone or fast-forward the public feed in ignored `.content-feed/`.
- `content:check`: run the canonical bundled Content Feed JSON Schema and privacy validator.
- `test:feed-contract`: build against valid fixtures and require invalid feeds to fail.
- `dev`, `check`, and `build`: fail before Astro starts when the feed is unavailable or incompatible.
- `check:links`: run after `build`.
- `test:e2e`: automatically discovers non-visual, non-accessibility Playwright tests by tag.
- `test:smoke`: runs the focused production route/provenance subset.
- `test:performance`: enforces route gzip/image/island budgets and runs mobile Chromium CSS coverage/LCP/CLS.
- `check:links`: validates generated routes, fragments, canonical/hreflang/RSS/sitemap/asset targets, redirects, JSON-LD, URL schemes, and path privacy.
- `check:project-readiness`: validates public project facts, EN/KO stories, verified stacks, scenarios, approved media provenance, demo disclosure, and private-link boundaries.
- `check:project-copy`: enforces purpose-specific EN/KO project copy density and scenario completeness.
- `check:links:external`: bounded report-only third-party link audit; do not add it to deployment blocking checks.

Use `CONTENT_FEED_PATH` for an existing local public-feed checkout. Never point it to private paper or writing repositories.

## Ownership

Website-owned:

- Astro pages, layouts, and UI components
- English/Korean localization
- SEO, RSS, sitemap, accessibility, and theme
- Public navigation and route tests
- `src/data/profile.ts`, locale-aware profile data, research copy, and project metadata
- presentation adapters in `src/utils/`

Feed-owned:

- `.content-feed/blog/`
- `.content-feed/papers/`
- `.content-feed/data/`
- `.content-feed/assets/`
- `.content-feed/manifest.json`

Studio-owned:

- content schemas and domain rules
- paper and writing authoring
- AI review and oral-exam generation
- formula/question/weekly/graph builders
- publishing and repository writes

The website may format dates, filter public records, and adapt feed records to UI props. Do not add estimated reading time to public writing. It must display canonical Growth snapshots, weekly reviews, activity, and graph data from the feed without recomputing private-source metrics.

Do not manufacture missing evidence in adapters. No synthetic review dimensions/history, badges, effort estimates, reading completion, translation status, graph fallback types, durations, or epoch dates.

## Content Loading

`src/content.config.ts` maps feed schema version 1 into the existing Astro presentation types. Local `src/content/projects/` remains website-owned. Do not recreate local blog, paper, queue, or implementation source directories.

The initial `bootstrap-empty` feed is valid only when every declared count is zero, eligibility is false, and generated research claims are absent. Generated feeds must pass the canonical validator.

Every production build exposes a minimal schema-v1 provenance record through meta tags and `/build-info.json`. It includes website/feed commits, content hash, feed schema, workflow run/attempt, build time, and environment. Local production releases use `workflowRunId: "local"`, `workflowRunAttempt: "0"`, and `environment: "production"`. The website SHA identifies the built source, not the separate `gh-pages` artifact commit or a later documentation/verification-tooling commit. Development-only diagnostics use `/dev-diagnostics/content-feed/` and must not be emitted in production.

## Routing

Keep English unprefixed and Korean under `/ko/`. Preserve existing public route shapes, including `/blog/[slug]/`, `/papers/[slug]/`, `/growth/`, `/week/`, and `/graph/`.

Use shared locale-aware views. Never add `/en/` or `/kr/` routes. Do not render silent English fallback content at a Korean content URL.

The public writing destination is named Blog, not Writing. When there are no public paper notes in a locale, `/papers/` or `/ko/papers/` is a compatibility redirect to the existing research-tools question, not an empty onboarding page. Do not restore empty Reading navigation. Preserve populated paper routes and feed boundaries.

## Coding Rules

- Use TypeScript and static-compatible Astro APIs.
- Keep React limited to search, filter, theme, and other genuine islands.
- Keep Node filesystem access in build-time feed adapters only; never bundle it into client islands.
- Keep personal identity centralized in `src/data/profile.ts`.
- Keep factual IDs, dates, status, links, and verified project properties in `src/data/facts/`; locale files contain copy only.
- Keep feed-specific compatibility logic out of UI components.
- Avoid unnecessary dependencies and large chart libraries.
- Do not commit `.content-feed/`, `dist/`, credentials, local caches, or machine-specific files to source branches. Only validated public static output belongs at the root of the separate `gh-pages` deployment branch, as described in `docs/deployment.md`.
- Do not write into the content-feed checkout.
- Preserve stable IDs separately from `canonicalSlug`; render all declared aliases as static redirects.
- Emit hreflang only for real public translation pairs. An unavailable locale opens an on-request explanation with an explicit collection link, not a silent redirect or permanent page warning.
- Serve only declared content-addressed assets with supported media types.
- Keep `BaseLayout` limited to tokens, base typography/accessibility, and navigation CSS. Load blog, paper, insight, prose, code, and KaTeX styles only from routes that use them.
- Use `StructuredData.astro` and `Breadcrumbs.astro`; serialize only factual public values and omit unknown identity fields.
- Keep noindex pages out of the sitemap by preserving the post-build sitemap pruning step.

## Design And Accessibility

- Maintain readable academic/editorial content and directly manipulable real materials. Home uses native CSS perspective on approved project evidence; Research uses question-linked image exploration and zoom/pan; Projects uses purpose filters and on-demand captured scenarios; About retains the opt-in approved identity. Do not restore unrelated introductory WebGL sculptures. Read `docs/content-led-interaction-brief.md` for the owner's latest correction and researched implementation brief.
- Keep site navigation and site-owned breadcrumb labels English in both locales; preserve Korean article content and natural Korean task copy. Do not stack language badges, estimated reading time, or a duplicate content-type eyebrow before article titles.
- Keep application mode limited to public paper workflows and Activity views.
- Use semantic landmarks and heading order.
- Preserve visible focus states, keyboard navigation, contrast, and mobile overflow protection.
- Native CSS remains preferred for ordinary motion. Three.js loads only after the third About identity click. Verify real input, painted output, reduced-motion/no-GPU fallbacks, and teardown. Measure development and production startup/input/idle work separately; renderer caps alone do not demonstrate optimization. Read `docs/interaction-motion.md` before changing their budgets.
- Keep graph list fallback and heatmap labels accessible.
- Do not expose developer or authoring instructions on public pages.
- Apply the two-second semantic test to every large image: its broad subject must be clear before adjacent copy is read.
- Generated images are limited to concrete concept scenes; technical systems use labeled diagrams and projects use real evidence.
- Empty functional states usually use no large image.
- Do not reuse Research media as project evidence or approve candidates automatically.
- Keep unapproved sources outside `public/` and review them through the development-only `/dev/media-review/` route.
- Publish only IDs recorded in `approvedMediaCandidateIds`; regenerate responsive production variants with `npm run media:publish`.
- Write public copy in the modest, activity-based voice defined in `docs/public-voice.md`.
- Keep the site brand Gnaroshi. Home and About may show the owner's name and explicitly supplied public academic facts. Store the selection in profile facts and locale copy, verify external citations, and do not commit the original CV, private contact details, or unpublished research from it. Do not infer other identity claims.
- Use Home for the personal introduction, projects, and actual recent writing. Interactions should help visitors explore the existing identity or inspect the work. Do not add unrelated games, audio toys, or playgrounds unless explicitly requested. Do not feature laboratory or publication figures, research questions, or Research navigation on Home. Keep research information on About and Research without retiring either URL. Preserve the approved mascot.

## Prohibited Changes

- Do not import `gnaroshi-paper-lab` or `gnaroshi-writing`.
- Do not add private repository tokens or a cross-repository PAT.
- Do not create paper files, blog drafts, or implementation records here.
- Do not add OpenAI calls, review generation, scoring scripts, publishing scripts, or an authoring CLI.
- Do not add `apps/api`, a database, OAuth, or a server runtime.
- Do not recompute canonical Growth, weekly review, or graph outputs from page content.
- Do not set an Astro repository subpath base.
- Do not weaken exact website/feed SHA checks or post-deploy verification. Serialize local releases and stop if `gh-pages` changes during preparation.
- Keep repository Actions disabled. Retained workflows are inactive historical tooling; do not dispatch, rerun, modify, or inspect runs/checks/logs without explicit owner authorization. Do not add repository tokens to trigger feed-only releases.
- Publish only locally validated public output to `gh-pages:/`, preserving `.nojekyll`, `CNAME`, the custom domain, and HTTPS. Follow `docs/deployment.md` and `docs/rollback.md`; a source push alone is not a release.

## Verification

For code changes:

```bash
npm run content:check
npm run check
npm run build
npm run check:i18n
npm run check:public-tone
npm run check:launch-content
npm run check:links
npm run test:smoke
npm run test:feed-contract
```

For route or interaction changes, also run `npm run test:e2e` and `npm run test:a11y`.

## Git Discipline

- Start with `git status --short --branch`.
- Keep commits focused and use conventional commit messages.
- For each file-changing prompt, verify, commit, and push unless blocked or explicitly told not to.
- Prefer a branch and PR for broad architecture changes.
- Report the commit, pushed branch, checks, failures, and deployment state.
