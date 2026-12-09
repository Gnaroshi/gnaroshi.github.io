# Homepage composition

Home introduces Mingyu Jung and leads to the bilingual About profile. Research links are intentionally absent from the home header, drawer, body, and footer; About links to the still-public Research page. The FlowVLA photo and featured citation were removed from Home and the photo derivative is no longer deployed. Neither About nor its research citations changed ownership.

- One introduction, one About link, and four swatches for the existing Gnaroshi artwork. The original mark and icons are unchanged. Selecting an edition changes the illustration and palette without moving the layout.
- Selected work follows the introduction. A project index sits beside the evidence on wide screens and above it on narrow screens. Studio and PaperFlow switch between approved captures of named workflow steps; the VLA project retains its repository evidence. Recent blog posts appear when available.
- The unrelated matching game and note player were removed, including their scripts and styles. Profile and portfolio links work without JavaScript.

## Previous verified release: 2026-12-09

- Website `390606cafdf9fdb5d4dc1ae10a6d967d68bf03fb`, Pages artifact `ec708c36cc4f24c88fdd6135d28863453417911f`, unchanged public feed `1deb21d9e0ca9c2f13211ea54ddef0370d4bb7fb`. The live build record matched all pinned inputs; nine live responses matched the production files byte for byte. Actions stayed disabled.
- Reviewed both homepages at 320, 390, 768 and 1440px in light and dark modes, including the selected evidence, workflow, and footer. Verified pointer and touch selection, keyboard focus, About navigation, and reduced-motion behavior. A live WebKit capture exposed mirrored backfaces despite passing state tests; added a rendered-pixel regression and confirmed the corrected screenshot and workflow on live Chromium and WebKit in both locales.
- Build, type, i18n, link, public copy/tone, smoke and accessibility checks passed. Feed tests validated 14 builds and rejected six malformed fixtures. Seven route performance checks passed; the local Home CLS measurement dropped from 0.033 to 0.000 after reserving the editions row. Initial HTML measured 8,790 to 6,343 bytes when gzipped independently (28% smaller). No new runtime package.

## Earlier releases

[PR #55](https://github.com/Gnaroshi/gnaroshi.github.io/pull/55) introduced the interactions and scoped navigation change. Source `7e7f8dec2d73803f552ca4a8e87888bd6593d0cd` and unchanged public feed `1deb21d9e0ca9c2f13211ea54ddef0370d4bb7fb` were published as `96e08b41420a994237e440754b834736340cd9fd` on `gh-pages`. Live provenance matched and the retired hero image returned 404. The existing Pages configuration was unchanged and Actions stayed disabled.

The production build, links, navigation, public tone, smoke tests, 11 targeted Chromium checks and six WebKit checks passed. Seven performance checks passed on the preceding build. Manual review and automated geometry checks found no name/art overlap on the final 320, 390, 768 and 1440px EN/KO light/dark matrix. On the live domain, changing the mascot, revealing a tile, playing/stopping notes and following About worked in both locales at 390px and 1440px.

### Click feedback and spacing follow-up

The earlier visual check missed the transient pointer effect and did not compare the two playground columns. Live Chromium and mobile WebKit inspection showed a detached, script-drawn square on press and a separate native tap highlight. The decorative square was removed; custom tap targets keep their own state feedback, and the keyboard retains a high-contrast outline.

The hero now lays out the artwork and introduction as separate grid items. The two playground headings and controls align at desktop widths and stack on mobile. The project's supporting copy shares the figure's width; the unrelated line beneath the figure was removed. Geometry tests cover EN/KO at 320, 390, 768, and 1440px, and exercise the controls rather than only the initial render.

Verified live source: `84217edac0b2dbb39a4318ad184c89794e89c733`; Pages artifact: `c3a5b9a48d1540047d44cd08b889d7a7684b1152`. The feed stayed unchanged. Desktop click, iPhone-emulated touch, and Tab focus were reproduced and checked against the deployed site.
