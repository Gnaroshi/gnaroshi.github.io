# Design Direction

## Identity

Gnaroshi is a personal academic and research site about studying AI systems, building software for research, and keeping useful notes. It should feel personal, technical, clean, and research-oriented. It is not a company site, not a lab homepage, and not a portfolio template.

The design should make writing, reading, and research activity feel primary. Visual style should support dense technical content without feeling crowded.

## Audience

- People working with AI who want to understand the questions and technical work.
- Lab members who want to read notes, logs, and project writeups.
- Recruiters and collaborators who need a concise signal of background, work, and contact links.
- Future self, using the site as an external memory for papers, questions, experiments, and progress.

## Principles

1. Blog-first and research-note friendly.
2. Minimal academic homepage, not marketing.
3. Dense but readable.
4. Fast page loads and low JavaScript.
5. Clear hierarchy for long-form technical writing.
6. Mobile friendly without hiding important content.
7. Accessible by default.
8. Static-export compatible.

## Content Rhythm

Use `--space-flow` for related blocks and `--space-section` for editorial bands. Page headers inside a page shell do not add their own bottom margin. Do not create blank eyebrow rows to align unrelated heading hierarchies. Sticky section indexes are compact, shared navigation rather than oversized numbered cards.

Research puts the selected question before its paired explanation and image. Desktop uses a reading spread; mobile puts the directly manipulable image before the longer explanation. Paired text blocks align to their first content line, not their shared height. Project scenarios pair a step with its screenshot on wide screens and preserve that reading order on mobile. Only actual ordered workflows use connectors.

Normal and reduced-motion screens must have identical section geometry at the same scroll position. Evidence screenshots remain uncropped on hover. See [interaction and motion](interaction-motion.md) and the [October audit](design-audit-2026-10-12.md).

## Visual Language

Use a restrained academic interface:

- Neutral background.
- High-contrast text.
- One quiet accent color for links, active filters, and focus states.
- Strong typography over decoration.
- Thin dividers and whitespace instead of heavy cards.
- Subtle code and math styling.
- Direct manipulation of real project/research material; quiet motion on long-form reading.
- No decorative gradient blobs, oversized hero art, or corporate landing-page sections.

The homepage leads with the person, then lets visitors select real projects and reveal approved captures of named workflow steps. One editorial grid ties the name, identity artwork, project index, and published writing together. Keep the screenshot and its original-size link distinct. Imperceptible hover effects alone do not satisfy the interactive direction. Research supports question-linked figure inspection; Projects exposes named captured workflows and purpose filtering. About starts with the approved flat identity. The third activation loads the faceted 3D model; the sixth adds angle-dependent foil. A drag across the stage turns it through a full circle. Preserve the last touch angle and keep pointer tracking off in reduced motion. Do not repeat unrelated 3D objects across introductions, disguise illustrations as evidence, or replace approved application media.

### Pixel identity layer

The current owner-selected direction adds a restrained pixel grammar to the existing academic interface. It is not a retro-game theme and does not replace the reading hierarchy.

- Use square two-pixel boundaries, short two-pixel hard shadows, stepped focus/current markers, and crisp small role glyphs in site chrome and compact interactive surfaces.
- Keep body text, Korean copy, equations, code, photographs, diagrams, and actual application screenshots normally rendered. Never apply a global pixelation filter.
- Keep system sans/serif typography for reading. System monospace may identify short eyebrow, technical, or status labels when contrast and EN/KO legibility remain intact.
- Use the approved pixel site mark with nearest-neighbor exports and `image-rendering: pixelated` only where the compact raster mark is displayed.
- Give each application one canonical functional role glyph and one key color: Studio lavender, PaperFlow mint, Arxiv sky, TR GPU Monitor coral, RunShelf butter yellow, ContentDeck peach, and codex-unlock-stale teal.
- Application key color communicates identity, never success, warning, failure, or availability by itself.
- Do not surround every section with decorative frames or turn cards into game inventory slots. Dividers and whitespace remain the primary content structure.

### Media

Simple media means one recognizable subject and one message, not abstract emptiness. A visitor should identify the broad subject of every large image within two seconds.

- Use generated media only for concrete concept scenes such as an active research workspace or a VLA task.
- Use labeled HTML/CSS or Figma diagrams for technical systems and processes.
- Use actual screenshots, manifests, terminal results, and reviewed artifacts for projects.
- Use no large image for empty functional states unless the image explains a real action.
- Functional controls use simple SVG icons.
- Do not force all media into one composition style or reuse a Research image as a project cover.

See `docs/media-principles.md` and `docs/image-semantic-review.md`.

## Layout

Use a global shell with:

- Header with site name and primary navigation.
- Main content area with a readable max width.
- Wider layout option for dashboards such as `/papers`.
- Footer with links, RSS if implemented, and small metadata.

General containers use 720px prose, 1040px content, 1200px wide, and a 1440px-capped full shell. Long-form articles use a wider reading column with the title aligned to it and a separate TOC on sufficiently wide screens; do not compound the article width with a second narrower prose or title limit. Gutters step from 16px to 20px, 28px, 32px, and 40px at the shared 480/768/1024/1280 breakpoints.

The first viewport of `/` should immediately identify:

- Name/site identity.
- Research/software focus.
- Current interests.
- Links to writing, reading notes, research, projects, and GitHub when those destinations have public content.

Avoid generic hero copy. The homepage should read like a concise personal academic page.

### Information Architecture

Primary navigation is limited to five destinations; the brand links to Home:

- Research
- Projects
- Blog (when public posts exist)
- Reading (when public paper notes exist)
- About

These names remain English across locales, including mobile, footer, and site-owned breadcrumb labels. Korean articles retain Korean body text, dates, and natural task copy. Article headers lead with the title and useful summary/date metadata, without duplicate category eyebrows, source-language badges, or estimated reading time. Missing translation information appears only when the alternate-language control is opened.

Activity is a utility destination. Now and public links belong in the homepage, About, and footer. Reading workflows stay grouped under a local Reading navigation instead of competing in the global header.

Public navigation follows feed-backed capability evidence. Empty Blog, Papers, and Activity destinations are omitted. Papers discovers all public note families in both interface languages: it prefers the current language when an explicit translation family has that version, otherwise links to the actual available language. Only a globally empty paper collection forwards its existing paper-index URL to the research-tools question. A populated Papers collection leads directly to actual notes and their original sources. Reading tutorials, three-pass checklists and practice entry points are retired; their former routes keep noindex compatibility redirects to the relevant paper or existing collection. Canonical records and authored note content are not deleted, translated, or duplicated into invented language routes.

### System Workflow

Home uses one compact semantic workflow in place of a separate Research Loop section. It explains stable repository roles in four ordered stages and links once to the complete `gnaroshi.dev` project architecture. The full variant uses repository cards, restrained visibility badges, collapsed exclusions, and an optional API sidecar.

The workflow is a static directed graph laid out by Dagre during the build, not a client-rendered dashboard. Repository names remain readable text, connectors are decorative, an ordered fallback carries the semantics, and mobile preserves the private-source-to-public-site order without horizontal scrolling.

### Visual Modes

Editorial mode covers Home, About, Research, Projects, Writing, and long-form detail pages. It uses narrative hierarchy, generous whitespace, narrow prose, and dividers before cards.

Application mode covers reading workflows and Activity. It uses compact controls, explicit state, one primary action, semantic surfaces, and progressive disclosure. It must not turn empty routes into zero-filled dashboards.

## Typography

Typography is the main visual asset.

Recommended direction:

- Use system fonts first unless a font dependency is intentionally chosen.
- Body: readable sans-serif or serif; prioritize rendering speed.
- Code: system monospace.
- Line height: generous for prose, tighter for metadata.
- Headings: compact and descriptive.
- Avoid negative letter spacing.
- Do not scale font sizes directly with viewport width.

Long-form pages need:

- Clear heading hierarchy.
- Table of contents where useful.
- Legible inline code and code blocks.
- Good spacing around equations, figures, callouts, and lists.

## Color And Theme

Keep design tokens in one place, likely `src/styles/tokens.css`.

Token categories:

- Backgrounds: page, muted, elevated.
- Text: primary, secondary, muted, inverse.
- Border: default, strong.
- Accent: link, hover, active.
- Status: skim, structured, deep, implemented, blocked.
- Heatmap levels: 0 through 4.

Light/dark theme support is desirable if it does not complicate MVP. Prefer CSS custom properties and `prefers-color-scheme`. If adding a manual theme toggle, implement it as a small isolated island.

## Components

Expected components:

- `SiteHeader`
- `SiteFooter`
- `PageTitle`
- `Prose`
- `TagList`
- `MetadataLine`
- `PostList`
- `ProjectCard`
- `PaperCard`
- `PaperHeatmap`
- `PaperFilters`
- `ReadingStats`
- `TableOfContents`

Component boundaries should reflect behavior and content type. Do not put content-specific personal data inside reusable UI components.

## Paper Dashboard UI

The `/papers` page grows with the record:

- At 0 papers, redirect the retired empty landing page to the existing research-tools question; do not advertise an empty capability.
- At 1-2 papers, show a compact note list and activity summary.
- At 3+ papers, reveal the heatmap and basic filters.
- At 2+ AI reviews, reveal review aggregates.
- Do not add oral-exam or recall-practice trends to the paper index.
- At 4+ weeks, reveal longitudinal analysis.

The dashboard can use React islands for filtering and sorting. The content source remains static MDX/Markdown.

## Evidence States

Public metrics require evidence, not merely available fields. Before eligibility, use honest labels such as `Collecting evidence`, `In progress`, and `Not ready yet`. Never use seed writing, hidden content, demo records, or empty generated files as achievements. Empty application pages should render static guidance with one next action and no unnecessary island hydration.

## Accessibility

Minimum requirements:

- Semantic HTML landmarks.
- Keyboard-accessible navigation and filters.
- Visible focus states.
- Sufficient color contrast in both themes.
- Correct heading order.
- Descriptive link text.
- Avoid interaction that requires hover only.
- Respect reduced motion.

## Animation

Motion must explain destination, progress, or state. The site uses progressive native CSS rather than a general animation framework:

- immediate document text without overlapping snapshots or body-wide clipping;
- a scroll-linked reading-progress marker on long editorial pages;
- current-section movement in compact local navigation;
- small focus, hover, pressed, theme, menu, and dialog transitions.

Do not add automatic render loops, custom cursors, scroll hijacking, motion-only feedback, or effects that hide content before JavaScript runs. Pointer tracking is limited to the explicitly activated identity. Preserve control geometry; explicit content selection may change the following document height rather than reserve large empty areas. Unsupported browsers keep a complete static interface, and reduced motion retains immediate explicit controls.

The owner-requested About identity, Home project desk, and Research image explorer are intentional exceptions to purely utilitarian micro-interaction. These defaults are not blanket bans on visual expression: preserve their intent (truthful content, readable hierarchy, bounded motion) while giving the visitor something meaningful to manipulate. About provides opt-in relief and foil while preserving the approved full-face raster. Home selects and turns existing project evidence. Research couples physical image dragging, keyboard arrows, and question selection to the actual question, explanation, and provenance caption. Keep reading routes static and text-forward. Reserve control geometry, avoid idle rendering, and retain complete flat/reduced-motion fallbacks.

See `docs/interaction-motion.md`.

## Design Acceptance Criteria

A future implementation satisfies this document when:

- The site loads fast and remains mostly static.
- The homepage clearly introduces Gnaroshi through current study, projects, and software work without an unsupported professional title.
- Blog and paper pages are more prominent than decorative presentation.
- Technical writing is comfortable to read on desktop and mobile.
- The paper dashboard reveals density only when data supports it and offers focused onboarding when empty.
- Styling decisions are centralized through tokens.
- No corporate or lab-homepage visual pattern dominates the site.
