# Personal profile refresh

The existing Home and About URLs now introduce the same person in English and Korean. Gnaroshi remains the site brand. `src/data/facts/profile.ts` stores the names, `src/data/facts/academicProfile.ts` records the owner-supplied academic facts, and `src/data/locales/academicProfile.ts` contains the paired copy. The November 2026 CV was consulted locally; no copy, download link, private contact data, manuscript or CV-derived file is part of this repository or the site.

## Public research evidence

- [FlowVLA project](https://mmai-laboratory.github.io/flowvla/) and [paper](https://arxiv.org/abs/2610.16160): the authors and accepted CoRL 2026 status.
- [Applied Energy article](https://www.sciencedirect.com/science/article/pii/S0306261926014546): the author list and article number. The volume is dated 2027; the article was published online in 2026.
- Home uses a crop of [Figure 5, FlowVLA, Go et al. (2026)](https://arxiv.org/html/2610.16160v1#A2.F5), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Crop: left 907 × 709 pixels of the experimental setup, offset 3px from the top and left, encoded as local 480, 768 and 907px AVIF/WebP. The caption links to the project and the About publication entry names all authors. This is the authors' experiment, not a portrait or generated image.

## Design decisions

- [Brandon Yasin's editorial portfolio](https://tympanus.net/codrops/2026/11/04/brandon-yasin-portfolio/) uses strong type over photography. Here a small palette and a single full-bleed real photograph keep the name and about link primary.
- [Jonas Reymondin's modular portfolio](https://tympanus.net/codrops/2026/03/16/jonas-reymondins-portfolio-reclaiming-the-ui-eye-through-systems-code-and-pixel-motion/) informed the separation of typographic hierarchy and small identity details. The existing full-face icon is unchanged.
- [Sirui Tao's academic homepage](https://dylantao.github.io/) puts a recognizable research identity before publications and projects. Here profile details are one click away and the first item after the hero is a real coauthored paper.
- The photo responds to pointer movement on desktop only. It moves without moving or fading text; updates stop when the pointer stops. The About relief/foil and project/research interactions remain opt-in. There is no new runtime dependency, font payload or cross-document transition.
- Research uses smaller question-selector thumbnails; Projects separates section navigation visually from purpose filters; Blog identifies an alternate-language original rather than implying an available translation.
