# Projects content model

Projects are website-owned public portfolio records. The registry contains exactly nine entries: two selected projects and seven applications. Adding a GitHub repository does not add it to the public portfolio automatically.

## Shared facts

`src/data/facts/projects.ts` owns stable, non-localized facts:

- `id`, `slug`, and discriminated `kind`
- product status and content stage
- platforms and verified technology IDs
- public links and portfolio grouping
- scenario ID, stable step IDs, media IDs, and demo-data state
- application-only distribution, data owner, Studio integration state, and source provenance

The three project kinds are `research`, `application`, and `infrastructure`. Application-only fields cannot appear on research or infrastructure records. Private repository URLs are never valid public links.

The index keeps selected work separate from applications. Application cards use the shared `applicationGroup` fact to distinguish research workflow, system utility, and learning tool roles without duplicating that classification in localized prose.

## Choosing the first frame

Use an approved screen showing the action in the summary, even when that means starting on step two. Keep the ordered steps and original-size capture available. The index and detail viewer share a single screen at a time. A step without a capture remains text. Neither a setup screen nor a fabricated desktop substitutes for evidence. For the two non-applications, the detail pages use the pinned setup revision and the interactive repository diagram.

## Localized stories

`src/data/projectStories.ts` owns prose only. English and Korean each provide `cardSummary`, `heroSummary`, `overview`, audience, primary use, key features, privacy, current state, limitations, milestones, scenario copy, and kind-specific detail copy.

Stable scenario IDs and step IDs remain in shared facts. `npm run check:project-copy` rejects translation drift and incomplete stories.

## Presentation

`ProjectDetailView.astro` owns route lookup, metadata, structured data, related writing, and public links. It delegates the body to exactly one component according to `project.kind`:

- `ResearchProjectDetail.astro`
- `ApplicationProjectDetail.astro`
- `InfrastructureProjectDetail.astro`

This prevents application integration copy from forcing research and infrastructure pages into the same outline.
