# Homepage reference review

Reviewed December 9, 2026. Opened 39 original sites from the [November/December Codrops selection](https://tympanus.net/codrops/webzibition/), [creator case studies](https://tympanus.net/codrops/tag/portfolio/), [Arche's developer selection](https://arche.directory/personal-portfolios/developers), and [personal-homepage examples](https://shepherdux.com/journal/personal-website-examples/). These are discovery sources, not evidence that a design is suitable. "Reviewed" below means the relevant surface was visibly rendered in Chromium; it does not mean a full audit or a claimed launch date. The study compares a 1365px first view and, for selected examples, the work below it or after entry. Eleven opening states did not provide enough evidence to review the main experience; two attempts did not yield a capture. Neither group is counted in the 26 reviewed sites.

## December 15 revision

The name and About link lead. The four print editions change the cover, not the page layout. We kept the direct work links used by [Paco Coursey](https://paco.me/) and the immediate response to input in [Rauno Freiberg's work](https://rauno.me/) as design references, not templates. The cover requires neither a game nor an introduction to the controls.

The gallery now opens on a populated Arxiv Discovery shortlist. PaperFlow and Studio show a plan and a candidate respectively. Real captures have an original-size link and a demo disclosure. The project index uses the setup record and the site's actual publishing path instead of illustrating repository pages with collages.

## December 9 preview

The navigation correction alone went to production: Research is present in the shared header, drawer, and footer. Projects, Blog, and About were preserved; there is still no Research panel or Research CTA in the home body. The portfolio design remains in [draft PR #56](https://github.com/Gnaroshi/gnaroshi.github.io/pull/56), not live.

| What we saw | What is different in the preview | What we did not carry over |
| --- | --- | --- |
| Stein and Appleton make the person legible before the portfolio gets busy. Raschka keeps a direct About route near the work rather than treating identity as an effect. | One page background for title and work, the name remains the first heading, and color is local to the approved mascot. About remains the first personal link. | A new portrait, tagline, biography claim or full-screen scene. |
| Metz, Phan, Yasin and Weightman make actual work the visual material; Chiang and Bouchard put readable destinations near it. | An index names Studio, PaperFlow and VLA; the active project explains itself before the capture. Studio is the first image because its candidate list is easier to identify at a glance than the former VLA manifest. Names link to actual project pages. | Fake device mockups, image collage overlap, status counters or a shelf of cards just to look full. |
| Zrnzević's image view keeps one subject in focus and keeps metadata adjacent. Comeau and Freiberg make a visible change feel consequential to the thing being shown. | Named workflow controls now sit **above** the Studio/PaperFlow image. Selecting one changes the actual capture, with a single reveal and no 3D flip. The previous capture and its full-size link stay intact until the next one decodes; a failed fetch does not replace it with a blank frame. | Gesture-only discovery, using a transition to move the page, changing screenshots on hover, and hiding important content behind an effect. |
| Kowalski, Coursey and Weng separate published writing from a work index without a repeated introduction. | The existing Blog links stay in global navigation. The Home recent-post block appears only when there is eligible public writing; no new posts were created for the redesign. | Placeholder essays, a decorative writing grid, or reorganizing the blog feed. |

## Live Survey

### Creative And Editorial Portfolios

| Original | Observation in the browser | Judgment |
| --- | --- | --- |
| [Katia Smet](https://katiasmet.com/) | Pink petals and a distinctive script title form a recognizable opening. | One authored motif is useful; full-screen decorative motion is not for this home. |
| [Rémy Godet](https://remygodet.fr/) | After the intro, isolated work thumbnails sit against white space in a spatial arrangement. | Adopt breathing room, not small unlabeled targets as the primary index. |
| [Will Phan](https://willphan.com/) | A short introduction gives way to a dark grid of images with compact project captions. | Real imagery and concise captions transfer; video density does not. |
| [Adrien Quéchon](https://www.adrienquechon.com/) | Expressive display type is visible over a mostly dark opening. | A strong typographic voice can carry the first view without a second synthetic illustration. |
| [Filip Zrnzević](https://filip.fyi/) | A single large photograph is surrounded by a small adjacent title and frame count. | One large capture with adjacent caption; maintain separate keyboard controls. |
| [Elizabeth Stein](https://elizabethannstein.com/) | An editorial headline leads into a visibly distinct contents index; there is a separate 3D route. | Strong introduction and conventional destinations; reject the stats and 3D metaphor here. |
| [Brandon Yasin](https://brandonyasin.com/) | The archive settles into a row of strong project photographs, with very little visible chrome. | Let actual work carry the visual weight; do not occlude UI screenshots with a photo-stack effect. |
| [Melanie Baratto](https://melaniesigrid.github.io/EditorialPortfolio/) | Editorial hero and huge high-contrast initials. | Borrow the emphasis on typographic hierarchy, not the monogram, code, or artwork. |
| [Rinat Seif](https://seifrinat.com/) | The entry sheet is a coherent printed-form motif with an explicit sound choice. Only the entry behavior is credited here. | Art direction can be consistent without adopting a gate or soundtrack. |
| [morimichi](https://m0r1m1ch1.com/) | CRT and Enter form the whole visible opening. Only the entry behavior is credited here. | A useful contrast: personal art concept, but too indirect for reaching a research site. |
| [Daiki Fujita](https://daikifujita.com/) | The opening exposes Work, About and Contact alongside the designed entry. Only the opening is credited here. | Keep useful route links accessible even when presentation gets expressive. |

### Developer And Research Homepages

| Original | Observation in the browser | Judgment |
| --- | --- | --- |
| [Andrej Karpathy](https://karpathy.ai/) | Bio and links lead directly into chronological work; tiny artifacts identify entries. | Put meaningful evidence near its title, not another decorative block. |
| [Lilian Weng](https://lilianweng.github.io/) | A short personal note above articles; Archive and Search stay in the header. | Preserve direct routes and avoid repeating the intro in each content band. |
| [Jay Alammar](https://jalammar.github.io/) | Site identity and technical writing appear immediately; diagrams and media belong to articles. | Keep technical images where their evidence is explained. |
| [Sebastian Raschka](https://sebastianraschka.com/) | Short role-first introduction; visible Blog, Books and external destinations. | The person's role and route links should be discoverable independently. |
| [Devan Metz](https://devanmetz.com/) | Short bio above prominent original project imagery; search starts in the exhaustive inventory. | Keep Home curated and reserve filtering/search for the project index. |
| [Simon Bouchard](https://www.simon-bouchard.com/) | Plain top navigation and named real technical projects follow the introduction. | Direct, titled routes transfer; not the long stack list. |
| [Isaac Bernat](https://www.isaacbernat.com/cv.html) | One compact navigation row gives separate paths to CV, projects and technical case studies. | Model navigation by destinations, not by what happens to be visible on the front page. |
| [Brittany Chiang](https://brittanychiang.com/) | Identity and navigation remain grouped while experience and projects scroll separately. | Preserve stable destinations; don't clone the sticky split-screen portfolio layout. |
| [Josh Comeau](https://www.joshwcomeau.com/) | A signature illustration distinguishes the page; article titles are still visible in the first view. | One signature object, not a collection of detached mini-games. |
| [Maggie Appleton](https://maggieappleton.com/) | Large serif introduction and clearly grouped publishing areas. | One strong type hierarchy; keep visible labels earned by actual content. |
| [Emil Kowalski](https://emilkowal.ski/) | Brief introduction, Projects, then dense Writing rows. | Make the writing index efficient rather than turning each title into a card. |
| [Rauno Freiberg](https://rauno.me/) | A loud visual gesture stays inside one area while named work and Field Notes have their own destinations. | A memorable moment need not animate the entire document. |
| [Paco Coursey](https://paco.me/) | Sparse text distinguishes work, projects and writing in parallel. | Clear grouping counts more than adding status badges. |
| [Tom Weightman](https://www.tomweightman.com/) | Name and short bio over recognizable app imagery; the nav remains direct. | Focus on identifiable real screens rather than unrelated mood media. |
| [Diogo Correia](https://diogotc.com/) | An animated field sits behind the person, while Blog and CV remain immediately accessible. | Keep those direct destinations; avoid perpetual animation around the home copy. |

## Excluded From The Live Comparison

Opening/loading only: [niceunderground](https://niceunderground.xyz/), [Romain Avalle](https://romainavalle.dev/), [Dominik Fojcik](https://fojcikdominik.com/), [Made by Igor](https://www.madebyigor.com/), [Yehor Herasymenko](https://herasymenkox.com/), [Orchestrated](https://orchestrated.nl/), [Effepinna](https://effepinnastudio.com/), [Houmahani Kane](https://houmahani.com/), [6G Studio](https://6g-studio.com/), [neundex](https://www.neundex.com/), and [Brice Deguigne](https://www.bricelab.dev/). Several served valid HTML, but their work was not visually confirmed after the intro in the timed capture. [Alaa Alnuaimi](https://alaa.works/) and [Adam Perlis](https://adamperlis.com/) timed out during capture. The articles for [Kane](https://tympanus.net/codrops/2026/11/26/houmahani-kane-portfolio/), [6G](https://tympanus.net/codrops/2026/12/04/6g-studio-portfolio/), and [Deguigne](https://tympanus.net/codrops/2026/11/25/brice-deguigne-3d-portfolio/) can explain their interaction choices but are not substitutes for a passing live check.

No reference design, code, image, audio or font was copied. The December 9 preview used Studio, PaperFlow and VLA captures.
