import type { Locale } from "../i18n/types";
import type { ProductStatus } from "./facts/projects";

export type LocalizedScenario = {
  title: string;
  context: string;
  demoDisclosure: string;
  steps: readonly { id: string; title: string; description: string }[];
};

export type ProjectStory = {
  title: string;
  cardSummary: string;
  heroSummary: string;
  overview: string;
  audience: string;
  primaryUse: string;
  keyFeatures: readonly string[];
  privacySummary: string;
  currentState: string;
  currentLimitations: readonly string[];
  nextMilestones: readonly string[];
  technicalNotes: readonly string[];
  studioRelationship: string;
  scenario: LocalizedScenario;
  detail: Readonly<Record<string, string | readonly string[]>>;
  linkLabels: Readonly<Record<string, string>>;
};

export const productStatusLabels: Readonly<Record<Locale, Record<ProductStatus, string>>> = {
  en: { prototype:"Prototype", "in-development":"In development", "usable-locally":"Usable locally", released:"Released", archived:"Archived" },
  ko: { prototype:"프로토타입", "in-development":"개발 중", "usable-locally":"로컬에서 사용 가능", released:"배포됨", archived:"보관됨" }
};

const en = {
  "gnaroshi-vla": {
    title:"gnaroshi_vla", cardSummary:"Run different vision-language-action models on the same task.",
    heroSummary:"I wanted to switch models without setting up a new experiment every time. This is where I work out what can stay the same.",
    overview:"Each model has an adapter. The method, environment, and output directory are separate settings, so I can check exactly what changed between runs.", audience:"Researchers comparing VLA implementations", primaryUse:"Try a model on a small task and keep the settings with the results.",
    keyFeatures:["Separate model, method, environment, and experiment configuration","Separate adapters for Seer and SimVLA","Run manifests and environment snapshots","A result directory for each run"],
    privacySummary:"The public repository includes a setup check, but no private datasets, credentials, or benchmark results.", currentState:"Seer and SimVLA have separate adapters and share the same run logs. I haven’t published benchmark results.",
    currentLimitations:["I’m still working out which settings belong in each adapter.","Cross-model result comparisons need reviewed runs before publication."], nextMilestones:["Complete consistent sanity checks across adapters.","Record reviewed comparison runs without overstating their scope."],
    technicalNotes:["Python owns orchestration and adapters.","YAML keeps model, method, environment, and node choices explicit."], studioRelationship:"",
    scenario:{title:"Checking a run before training",context:"Configure a small example run and inspect the evidence it leaves behind.",demoDisclosure:"This test checks the setup. It’s not a benchmark.",steps:[{id:"configure",title:"Choose the run",description:"Select an architecture, method, environment, and experiment configuration."},{id:"sanity-check",title:"Run a sanity check",description:"Run a small task to catch incompatible settings before training."},{id:"inspect-manifest",title:"Inspect the manifest",description:"Review the resolved configuration and environment snapshot."},{id:"open-results",title:"Open the result directory",description:"Check where the run saved its outputs."}]},
    detail:{researchQuestion:"Which parts of a VLA experiment can be shared without erasing differences that matter?",approach:["Keep model-specific behavior behind explicit adapters.","Separate reusable methods from environment and launch details."],verifiedArtifact:"The public evidence shows repository structure, a real configuration, a generated run manifest, and a redacted sanity-run result.",reproducibility:["Composed configuration records every selected layer.","Run manifests and environment snapshots preserve context."],currentEvidence:"The current evidence establishes the experiment structure and a lightweight execution check only.",unknowns:["Whether the same adapter boundary remains useful across more VLA families.","Which efficiency comparisons remain fair across implementations."]}, linkLabels:{repository:"Repository"}
  },
  "gnaroshi-dev": {
    title:"gnaroshi.dev", cardSummary:"The code behind this site, from a local note to a published page.",
    heroSummary:"I keep rough notes and finished posts side by side on my Mac. Only the pieces I choose to publish reach this site.",
    overview:"Studio exports the public files to a separate Git repository. Astro builds both language versions from those files and records the revision in each build.", audience:"Readers and site maintainers", primaryUse:"Publish a note without sending the original draft to the website.",
    keyFeatures:["English and Korean routes","Public-feed validation","Evidence-gated navigation and metrics","Exact GitHub Pages build provenance"],
    privacySummary:"The website reads the public feed. It has no access to my draft repositories.", currentState:"I build the site locally, publish it to GitHub Pages, then check the live site and feed revisions.",
    currentLimitations:["New posts only appear after the next site build."], nextMilestones:["Publish more reviewed writing and the first public paper note.","Keep public navigation useful as the feed grows."],
    technicalNotes:["Astro produces a static site with minimal client islands.","Playwright, link, localization, media, and feed-contract checks gate deployment."], studioRelationship:"Studio prepares and publishes the feed; it does not write the website repository.",
    scenario:{title:"From draft to live page",context:"Follow one reviewed record from private editing to the verified public build.",demoDisclosure:"The workflow uses illustrative repository states and does not expose private content.",steps:[{id:"write-private",title:"Write privately",description:"Edit the original Markdown file in a private repository."},{id:"preview-fields",title:"Preview public fields",description:"Select and review only the fields intended for the public feed."},{id:"publish-feed",title:"Publish the feed",description:"Check the exported files against the last public version before pushing them."},{id:"verify-deploy",title:"Verify the site",description:"Confirm build-info.json matches the expected website and feed commits."}]},
    detail:{problem:"A public website should not become the storage location for unfinished research notes and drafts.",publicWorkflow:["Private sources are checkpointed separately.","The publisher creates a deterministic public feed.","The website validates, builds, deploys, and verifies the exact feed commit."],repositoryBoundaries:["Paper Lab and Writing own private source files.","Studio owns authoring and publishing.","Content Feed owns generated public records.","gnaroshi.dev owns presentation only."],deploymentVerification:["A locally validated static artifact is published to GitHub Pages.","The deployed build-info record is compared with the expected commits."]}, linkLabels:{repository:"Repository","live-site":"Live site"}
  },
  "gnaroshi-studio": {
    title:"Gnaroshi Studio", cardSummary:"Edit a note on your Mac and preview what will go on the site.",
    heroSummary:"Saving a paper note and publishing it are two different decisions. Studio lets me see what a reader would get before I make the second one.",
    overview:"The desktop app and command line read the same Markdown files. A Git commit saves a version of my work without putting it online.", audience:"People who keep notes and drafts in Git", primaryUse:"Save a revision in Git and check which edits readers will see.",
    keyFeatures:["Local paper and writing editors","Managed Apps availability and health checks","Separate Git checkpoints","Preview-first public feed publishing","Deployment monitoring and provenance verification"],
    privacySummary:"Notes start out private. Studio doesn’t save tokens in its app data.", currentState:"On my Mac I can edit notes, commit changes, preview a post, publish it, and follow the deployment.",
    currentLimitations:["Distributed macOS signing and notarization are not configured.","Several managed-app provider releases remain under review."], nextMilestones:["Complete signed distribution decisions.","Finish provider compatibility checks before advertising more managed actions."],
    technicalNotes:["React and TypeScript render the Tauri desktop UI.","Rust commands and shared packages keep filesystem, Git, and publishing boundaries typed.","The private repository URL is intentionally not public."], studioRelationship:"Studio is the control plane; each companion app still owns its data and full workflow.",
    scenario:{title:"Sending a paper to PaperFlow",context:"Review companion apps and one paper candidate without publishing it.",demoDisclosure:"All candidate titles and app activity in these screenshots are demo data.",steps:[{id:"review-apps",title:"Review managed apps",description:"Confirm PaperFlow and Arxiv Discovery are available before starting a handoff."},{id:"review-candidates",title:"Paper shortlist",description:"Read the titles and abstracts in the shortlist."},{id:"preview-handoff",title:"PaperFlow preview",description:"Check exactly which public metadata would be sent to PaperFlow."},{id:"checkpoint-preview",title:"Inspect the checkpoint",description:"Review the pending local change and stop before commit or publication."}]},
    detail:{}, linkLabels:{}
  },
  paperflow: {
    title:"PaperFlow", cardSummary:"Preview collection changes and possible duplicates in Zotero.",
    heroSummary:"Before I reorganize my Zotero library, I want to know which papers will move and which entries might be duplicates.",
    overview:"The Python command line reads the library and proposes changes. The Mac app shows the plan for review, leaving Zotero untouched until I apply it.", audience:"People maintaining a local Zotero paper library", primaryUse:"Review each suggested move before applying it to the library.",
    keyFeatures:["Read-only Zotero Local API scan","Organization and duplicate plans","Dry-run reports","Confirmation before changes are applied","Local PDF vault workflows"],
    privacySummary:"Credentials stay in Keychain and are masked in logs. The demo doesn’t open your Zotero library.", currentState:"I can scan a local library, review import plans, generate reports, and manage PDFs. I’m still testing the connection to Studio.",
    currentLimitations:["Final packaged-app and appearance checks remain.","I still check each proposed change by hand."], nextMilestones:["Complete packaged macOS verification.","Keep apply confirmations visible as integrations mature."],
    technicalNotes:["Python is the canonical planning engine.","SwiftUI and AppKit provide the macOS interface.","Zotero remains the owner of library metadata."], studioRelationship:"Studio may open PaperFlow or preview a selected-paper handoff. PaperFlow alone owns Zotero access and apply decisions.",
    scenario:{title:"Reviewing a Zotero cleanup",context:"Plan a deterministic synthetic library reorganization without writing to Zotero.",demoDisclosure:"The library counts and proposed changes are example data; no real Zotero library is opened.",steps:[{id:"scan-library",title:"Scan read-only",description:"Check the collection and item counts without editing the library."},{id:"generate-plan",title:"Generate a plan",description:"Prepare collection moves and duplicate groups without applying them."},{id:"review-changes",title:"Review each proposal",description:"Check which papers would move and where they would go."},{id:"stop-before-apply",title:"Check before applying",description:"The demo stops here. It can’t change the library."}]}, detail:{}, linkLabels:{repository:"Repository"}
  },
  "arxiv-discovery": {
    title:"Arxiv Discovery", cardSummary:"Shortlist new arXiv papers before downloading any PDFs.",
    heroSummary:"I can read the abstract, check the authors, and see what I’d send to PaperFlow before I download a paper.",
    overview:"The local Flask app and the command line both let me review search results. Opening a result doesn’t trigger a download.", audience:"Readers following new arXiv papers", primaryUse:"Check what PaperFlow would receive without downloading the PDF.",
    keyFeatures:["Recent candidate list","Browse abstracts without downloading PDFs","Candidate detail review","Public-metadata-only handoff preview"],
    privacySummary:"The demo uses fictional papers. It makes no network requests and includes no PDFs or local paths.", currentState:"The local app lists papers, opens their details, and previews the information PaperFlow would receive.",
    currentLimitations:["The newer package restructuring is not yet committed to the public main branch.","The local interface still needs broader workflow and theme review."], nextMilestones:["Land the package restructuring separately.","Verify no-download behavior across the final CLI and local UI."],
    technicalNotes:["Python and Flask serve the local review interface.","Jinja renders the list, detail, and handoff pages.","The repository link is public; no private source is exposed."], studioRelationship:"Studio may request discovery or preview a candidate handoff after provider compatibility is reviewed.",
    scenario:{title:"Choosing a paper to read",context:"Review deterministic VLA candidates and stop before any PDF download or write.",demoDisclosure:"Titles, authors, dates, and summaries are synthetic example metadata.",steps:[{id:"discover",title:"Discover candidates",description:"Scan the list of recent titles without downloading the papers."},{id:"filter",title:"Narrow the list",description:"Review only the candidates relevant to the current question."},{id:"inspect-candidate",title:"Inspect one paper",description:"Read the selected metadata while PDF download remains disabled."},{id:"preview-handoff",title:"PaperFlow preview",description:"Confirm that only public metadata would be sent to PaperFlow."}]}, detail:{}, linkLabels:{repository:"Repository"}
  },
  runshelf: {
    title:"RunShelf", cardSummary:"Look up a failed experiment without moving its checkpoints.",
    heroSummary:"When a run fails, I usually need its settings and last few metrics before I need the model weights.",
    overview:"RunShelf reads the run files on disk and points to larger files where they already live. The Mac app and Python package use those same records.", audience:"Researchers revisiting local and remote experiment records", primaryUse:"Find the code, settings, and output files for a failed run.",
    keyFeatures:["Completed, running, and failed run states","Configuration and source context","Selected metric summaries","External artifact references","Local file-backed records"],
    privacySummary:"The screenshots use sample runs and substitute identifiers for real file paths.", currentState:"The Mac app shows run settings, notes, metrics, and links to files. Sharing a summary with Studio is still under review.",
    currentLimitations:["A stable selected-run route is not yet available for Studio.","Distribution and app identity still need final review."], nextMilestones:["Add a stable selected-run route.","Complete local distribution checks."],
    technicalNotes:["Python owns the file-backed run model and CLI.","SwiftUI presents the macOS browser.","Checkpoints remain references rather than copied assets."], studioRelationship:"Studio may show a compact recent-run summary and open RunShelf; it does not own run indexing.",
    scenario:{title:"Tracing a failed run",context:"Use an example workspace to inspect one failed run without exposing remote infrastructure.",demoDisclosure:"Run names, commits, metrics, and reference URIs are deterministic example data.",steps:[{id:"open-runs",title:"Open the run list",description:"Compare completed, running, and failed example records."},{id:"filter-failed",title:"Choose the failure",description:"Open the failed run from the list."},{id:"inspect-context",title:"Review run context",description:"Check configuration, example source commit, and selected metrics."},{id:"review-references",title:"Follow references",description:"Find the checkpoint reference without copying the file."}]}, detail:{}, linkLabels:{}
  },
  "tr-gpu-monitor": {
    title:"TR GPU Monitor", cardSummary:"Check GPU memory across remote machines from a Mac.",
    heroSummary:"A server can look free because it stopped reporting. I want the age of the reading next to the memory numbers.",
    overview:"The Mac app polls the NVIDIA hosts I configure. It keeps the readings and handles notifications locally.", audience:"People checking remote GPU capacity before starting a run", primaryUse:"Compare free GPU memory before starting a training job.",
    keyFeatures:["Multi-host availability overview","GPU utilization and memory detail","Stale and unreachable states","Local notifications","Status summaries without server credentials"],
    privacySummary:"The three servers are fictional. The demo includes no SSH settings, usernames, or credentials.", currentState:"The app monitors hosts, saves readings, and sends alerts on my Mac. Sharing status with Studio is still under review.",
    currentLimitations:["A full local Xcode build requires selecting the complete Xcode developer directory.","Final package and menu-bar identity checks remain."], nextMilestones:["Complete full Xcode and packaged-app verification.","Review the sanitized provider contract with Studio."],
    technicalNotes:["SwiftUI owns the presentation layer.","SQLite or UserDefaults can store local state.","SSH credentials and detailed processes remain inside the monitor."], studioRelationship:"Studio may receive a short sanitized summary and open the monitor; it never receives SSH credentials or full process arguments.",
    scenario:{title:"Finding room for a training job",context:"Compare three synthetic hosts before choosing capacity for a training run.",demoDisclosure:"All host names, GPU values, and warning timestamps are deterministic example data.",steps:[{id:"check-hosts",title:"Check the overview",description:"See one available host, one high-memory host, and one stale host."},{id:"spot-pressure",title:"Find memory pressure",description:"Identify demo-gpu-02 before starting another workload."},{id:"compare-hosts",title:"Compare details",description:"Review utilization and memory for two synthetic A100 hosts."},{id:"review-warning",title:"Inspect the stale state",description:"Confirm the unreachable warning without attempting a real connection."}]}, detail:{}, linkLabels:{}
  },
  "codex-unlock-stale": {
    title:"codex-unlock-stale", cardSummary:"Clear a stale Codex lock after reconnecting to VS Code over SSH.",
    heroSummary:"After a laptop wakes up, the old VS Code extension host can still hold the lock on a Codex conversation.",
    overview:"This Bash script lists the remote extension hosts so I can tell the old process from the one I’m using. It checks for active work before cleanup.", audience:"People using Codex through VS Code Remote SSH on a Linux host", primaryUse:"Release a stale lock without editing conversation files.",
    keyFeatures:["Dry-run process inspection","Newest-host preservation","Active-child safety stop","SIGTERM-first cleanup","No conversation-file access"],
    privacySummary:"The script checks running processes. It never reads or changes conversation files.", currentState:"Version 0.1.0 runs in a Linux shell on the remote machine.",
    currentLimitations:["The process matcher targets the current OpenAI VS Code extension path and may need updates if that layout changes.","It is a recovery utility, not an official OpenAI-supported repair path."], nextMilestones:["Keep the matcher covered as extension layouts change.","Add verified reports for other Linux remote environments when available."],
    technicalNotes:["Bash coordinates process inspection and guarded signals.","Linux ps supplies parent, age, and command metadata.","The matcher recognizes VS Code Remote extension hosts and the Codex app-server path."], studioRelationship:"No Studio integration is planned; the utility is intentionally a standalone terminal recovery command.",
    scenario:{title:"Recovering after an SSH reconnect",context:"Inspect two synthetic extension hosts, preserve possible active work, and release only the stale lock.",demoDisclosure:"Process IDs, ages, and child commands are synthetic example data; no conversation data is read.",steps:[{id:"inspect",title:"Inspect first",description:"Run a dry run to see which extension host would stay open."},{id:"protect-active-work",title:"Protect active work",description:"Stop automatically when the stale host still has a non-helper command child."},{id:"release-lock",title:"Release the lock",description:"After the child is gone, terminate only the stale extension host and verify one current app server remains."}]}, detail:{}, linkLabels:{repository:"Repository"}
  },
  contentdeck: {
    title:"ContentDeck", cardSummary:"Loop a few lines of a video with the subtitles in view.",
    heroSummary:"I can replay a few seconds of dialogue without dragging the playhead back every time.",
    overview:"The web and desktop versions share a React player. A local service opens the media without giving remote pages access to the shell.", audience:"People practicing short passages from supported media", primaryUse:"Practice a passage by looping it with subtitles.",
    keyFeatures:["Provider detection","Subtitle display","Full and segment repeat","Saved segment context","Web and Electron modes"],
    privacySummary:"The demo uses a generated clip and audio. It includes no viewing history or external media links.", currentState:"The browser and Electron versions both support subtitles and looping a clip or a selection.",
    currentLimitations:["The packaged Electron app still needs a complete local verification pass.","Provider behavior depends on the source and available subtitle metadata."], nextMilestones:["Complete packaged Electron verification.","Keep provider failures and subtitle availability explicit."],
    technicalNotes:["React and TypeScript share the player state.","Electron provides the local desktop shell.","Vite builds the web renderer; the bounded local service uses Fastify."], studioRelationship:"Studio may open a validated media URL in ContentDeck, but playback and subtitle state remain in ContentDeck.",
    scenario:{title:"Repeating a line of dialogue",context:"Practice one short segment from a generated rights-safe local clip.",demoDisclosure:"The clip, audio, subtitles, and session values are generated example data.",steps:[{id:"open-media",title:"Open the media",description:"Open the local demo clip offline."},{id:"confirm-subtitles",title:"Confirm subtitles",description:"Check that the subtitle track is visible during playback."},{id:"select-segment",title:"Select 16 seconds",description:"Mark a short 00:12–00:28 practice segment."},{id:"repeat",title:"Enable repeat",description:"Loop the selected segment while keeping the subtitle visible."}]}, detail:{}, linkLabels:{repository:"Repository"}
  }
} satisfies Record<string, ProjectStory>;

const ko: Record<keyof typeof en, ProjectStory> = {
  "gnaroshi-vla": {
    ...en["gnaroshi-vla"],
    title: "gnaroshi_vla",
    cardSummary: "서로 다른 비전·언어·행동 모델에 같은 과제를 실행합니다.",
    heroSummary: "모델을 바꿀 때마다 실험 환경을 새로 꾸리지 않아도 되면 좋겠다고 생각했습니다. 어디까지 같은 설정을 쓸 수 있을지 시험하는 작업입니다.",
    overview: "입출력은 각 모델의 어댑터가 처리합니다. 실행 방법과 환경, 결과 저장 위치는 따로 설정해 두 실행에서 무엇이 달라졌는지 확인합니다.",
    audience: "VLA 구현을 비교하는 연구자",
    primaryUse: "짧게 실행해 보고 설정과 결과를 함께 남깁니다.",
    keyFeatures: ["모델·방법·환경·실험 설정 분리", "Seer와 SimVLA 전용 어댑터", "실행 매니페스트와 환경 스냅샷", "명확한 결과 디렉터리"],
    privacySummary: "공개 저장소에는 설정을 확인하는 예시만 올렸습니다. 비공개 데이터와 인증 정보, 벤치마크 결과는 담지 않았습니다.",
    currentState: "Seer와 SimVLA의 어댑터는 따로 두고 실행 기록은 같은 방식으로 남깁니다. 공개한 벤치마크 결과는 없습니다.",
    currentLimitations: ["모델마다 따로 둘 설정을 정리하는 중입니다.", "모델 간 비교 결과는 검토한 실행이 쌓인 뒤 공개해야 합니다."],
    nextMilestones: ["어댑터별 기본 동작 점검을 같은 기준으로 맞춥니다.", "범위를 과장하지 않는 비교 기록을 남깁니다."],
    technicalNotes: ["Python이 실행 조정과 어댑터를 담당합니다.", "YAML에 모델, 방법, 환경, 노드 선택을 명시합니다."],
    scenario: { title: "학습 전 설정 점검", context: "작은 실행을 설정하고 어떤 근거가 남는지 확인합니다.", demoDisclosure: "설정 확인용 예시이며 벤치마크 결과가 아닙니다.", steps: [
      { id: "configure", title: "설정 고르기", description: "아키텍처와 방법, 환경, 실험 설정을 고릅니다." },
      { id: "sanity-check", title: "시험 실행", description: "작은 과제로 시작해 설정이 서로 맞는지 확인합니다." },
      { id: "inspect-manifest", title: "매니페스트 확인", description: "실제로 적용된 설정과 실행 환경을 확인합니다." },
      { id: "open-results", title: "결과 위치 열기", description: "결과가 어느 폴더에 저장됐는지 확인합니다." }
    ] },
    detail: { researchQuestion: "중요한 모델 차이를 지우지 않으면서 VLA 실험의 어느 부분까지 함께 쓸 수 있을까?", approach: ["모델별 동작은 명시적인 어댑터 뒤에 둡니다.", "재사용할 방법과 환경·실행 세부사항을 나눕니다."], verifiedArtifact: "공개 검증 자료에는 저장소 구조와 실제 설정, 생성된 실행 매니페스트, 경로를 가린 기본 동작 점검 결과가 있습니다.", reproducibility: ["조합된 설정이 선택한 계층을 모두 기록합니다.", "실행 매니페스트와 환경 스냅샷이 실행 맥락을 보존합니다."], currentEvidence: "현재 근거는 실험 구조와 가벼운 실행 점검까지만 보여 줍니다.", unknowns: ["더 많은 VLA 계열에서도 같은 어댑터 경계가 유용한지는 아직 알 수 없습니다.", "구현마다 공정한 효율 비교 기준을 더 확인해야 합니다."] },
    linkLabels: { repository: "저장소" }
  },
  "gnaroshi-dev": {
    ...en["gnaroshi-dev"],
    title: "gnaroshi.dev",
    cardSummary: "로컬에서 쓴 글이 이 사이트에 올라오기까지의 과정입니다.",
    heroSummary: "제 Mac에는 메모와 완성된 글이 섞여 있습니다. 그중 공개할 글만 골라 이 사이트에 올립니다.",
    overview: "Studio가 공개할 파일을 별도 Git 저장소로 보냅니다. Astro는 그 파일로 한국어와 영어 페이지를 만들고 어느 버전으로 빌드했는지 기록합니다.",
    audience: "이 사이트를 읽거나 관리하는 사람",
    primaryUse: "초안은 비공개로 두고 선택한 내용만 사이트에 올립니다.",
    keyFeatures: ["영문·국문 경로", "공개 피드 검증", "근거가 있을 때만 보이는 탐색과 지표", "GitHub Pages 배포 출처 기록"],
    privacySummary: "사이트는 공개 피드만 읽습니다. 초안을 보관하는 저장소에는 접근할 수 없습니다.",
    currentState: "로컬에서 빌드해 GitHub Pages에 올린 뒤 사이트와 콘텐츠의 버전이 맞는지 확인합니다.",
    currentLimitations: ["새로 발행한 글은 사이트를 다시 빌드해야 반영됩니다."],
    nextMilestones: ["검토한 글을 더 공개하고 첫 공개 논문 읽기 기록을 남깁니다.", "공개 자료가 늘어도 탐색을 단순하게 유지합니다."],
    technicalNotes: ["Astro가 클라이언트 자바스크립트를 최소화한 정적 사이트를 만듭니다.", "Playwright, 링크, 번역, 미디어, 피드 계약 검사가 배포 전에 실행됩니다."],
    studioRelationship: "Studio가 공개 피드를 준비하고 발행하지만 웹사이트 저장소를 직접 쓰지는 않습니다.",
    scenario: { title: "초안에서 공개 페이지까지", context: "검토한 기록 하나가 비공개 작성에서 배포 확인까지 가는 과정을 봅니다.", demoDisclosure: "설명용 저장소 상태를 사용하며 비공개 내용은 노출하지 않습니다.", steps: [
      { id: "write-private", title: "비공개로 작성", description: "비공개 저장소에서 마크다운 원고를 고칩니다." },
      { id: "preview-fields", title: "공개 항목 확인", description: "공개 피드에 넣을 항목만 골라 다시 확인합니다." },
      { id: "publish-feed", title: "피드 발행", description: "내보낸 파일을 이전 공개 버전과 비교한 뒤 올립니다." },
      { id: "verify-deploy", title: "사이트 확인", description: "build-info.json의 웹사이트와 피드 커밋이 예상값과 같은지 확인합니다." }
    ] },
    detail: { problem: "공개 웹사이트가 미완성 기록과 초안의 저장소가 되어서는 안 됩니다.", publicWorkflow: ["비공개 원본 저장소를 따로 체크포인트합니다.", "발행 도구가 같은 입력에서 같은 공개 피드를 만듭니다.", "웹사이트가 피드를 검증하고 빌드한 뒤 배포 결과를 확인합니다."], repositoryBoundaries: ["Paper Lab과 Writing이 비공개 원본을 소유합니다.", "Studio가 작성과 발행을 맡습니다.", "Content Feed가 생성된 공개 기록을 소유합니다.", "gnaroshi.dev는 표시만 맡습니다."], deploymentVerification: ["로컬에서 검증한 정적 결과물을 GitHub Pages에 게시합니다.", "배포된 build-info와 예상 커밋을 비교합니다."] },
    linkLabels: { repository: "저장소", "live-site": "사이트" }
  },
  "gnaroshi-studio": {
    ...en["gnaroshi-studio"],
    cardSummary: "Mac에서 논문 노트를 쓰고 공개할 부분만 미리 봅니다.",
    heroSummary: "논문을 읽다가 적어 둔 메모까지 공개하고 싶지는 않습니다. Studio에서 발행 전에 독자에게 보일 내용을 확인합니다.",
    overview: "데스크톱 앱과 명령줄 도구가 같은 마크다운 파일을 읽습니다. Git에 작업을 저장해도 사이트에는 올라가지 않습니다.",
    audience: "Git으로 노트와 초안을 관리하는 사람",
    primaryUse: "Git에 버전을 남기고 독자에게 보일 변경 사항을 확인합니다.",
    keyFeatures: ["로컬 논문·글 편집", "관리 앱 상태 확인", "분리된 Git 체크포인트", "공개 피드 미리보기와 발행", "배포 상태와 출처 확인"],
    privacySummary: "새 노트는 비공개로 시작합니다. 앱 데이터에 토큰을 저장하지 않습니다.",
    currentState: "Mac에서 노트를 쓰고 변경 사항을 커밋할 수 있습니다. 글을 미리 보고 발행한 뒤 배포 진행 상황도 확인합니다.",
    currentLimitations: ["배포용 macOS 서명과 공증은 아직 설정하지 않았습니다.", "일부 관리 앱 연결은 배포 전 검토가 더 필요합니다."],
    nextMilestones: ["서명된 배포 방식을 결정합니다.", "관리 동작을 늘리기 전에 앱 연결 호환성을 확인합니다."],
    technicalNotes: ["React와 TypeScript가 Tauri 데스크톱 UI를 표시합니다.", "Rust 명령과 공통 패키지가 파일, Git, 발행 경계를 형식이 정해진 계약으로 유지합니다.", "비공개 저장소 URL은 공개하지 않습니다."],
    studioRelationship: "Studio는 조정 역할만 하며 보조 앱은 자체 데이터와 전체 작업 흐름을 계속 소유합니다.",
    scenario: { title: "PaperFlow로 보낼 논문 확인", context: "발행하지 않은 채 보조 앱과 논문 후보 하나를 검토합니다.", demoDisclosure: "화면의 후보 제목과 앱 활동은 모두 정해진 설명용 데이터입니다.", steps: [
      { id: "review-apps", title: "관리 앱 확인", description: "전달을 시작하기 전에 PaperFlow와 Arxiv Discovery를 쓸 수 있는지 봅니다." },
      { id: "review-candidates", title: "논문 후보", description: "목록에서 논문 제목과 초록을 읽습니다." },
      { id: "preview-handoff", title: "PaperFlow 미리보기", description: "PaperFlow로 넘길 공개 메타데이터 범위를 확인합니다." },
      { id: "checkpoint-preview", title: "체크포인트 확인", description: "보류 중인 로컬 변경을 보고 커밋이나 발행 전에 멈춥니다." }
    ] },
    detail: {},
    linkLabels: {}
  },
  paperflow: {
    ...en.paperflow,
    cardSummary: "Zotero에서 논문을 옮기기 전에 이동할 항목과 중복 후보를 확인합니다.",
    heroSummary: "Zotero 서재를 정리할 때 어느 논문이 어디로 옮겨 갈지, 같은 논문이 두 번 들어가지는 않았는지 먼저 보고 싶었습니다.",
    overview: "Python 도구가 서재를 읽어 정리할 항목을 제안합니다. Mac 앱에서 제안을 살펴보고 적용하기 전까지는 원본을 건드리지 않습니다.",
    audience: "Zotero에 논문을 모으는 사람",
    primaryUse: "서재에 반영하기 전에 논문이 어디로 이동할지 확인합니다.",
    keyFeatures: ["Zotero Local API 읽기 전용 스캔", "정리·중복 계획", "시험 실행 보고서", "변경 전 확인 절차", "로컬 PDF 보관함"],
    privacySummary: "인증 정보는 키체인에 저장하고 로그에서는 가립니다. 데모는 실제 Zotero 서재를 열지 않습니다.",
    currentState: "로컬 서재를 훑고 가져올 목록을 검토하거나 보고서를 만들고 PDF를 정리할 수 있습니다. Studio 연동은 검토 중입니다.",
    currentLimitations: ["최종 패키지 앱과 화면 모양 확인이 남았습니다.", "변경 사항은 적용 전에 하나씩 직접 확인해야 합니다."],
    nextMilestones: ["패키지된 macOS 앱을 확인합니다.", "연결이 늘어도 적용 확인을 눈에 띄게 유지합니다."],
    technicalNotes: ["Python이 정리 계획의 기준 구현입니다.", "SwiftUI와 AppKit이 macOS 인터페이스를 제공합니다.", "라이브러리 메타데이터의 소유자는 Zotero입니다."],
    studioRelationship: "Studio는 PaperFlow를 열거나 선택한 논문 전달을 미리 볼 수 있습니다. Zotero 접근과 적용 판단은 PaperFlow만 맡습니다.",
    scenario: { title: "Zotero 서재 정리 전 확인", context: "합성 라이브러리의 정리 계획을 만들되 Zotero에는 쓰지 않습니다.", demoDisclosure: "라이브러리 수와 변경 제안은 설명용 데이터이며 실제 Zotero 라이브러리를 열지 않습니다.", steps: [
      { id: "scan-library", title: "읽기 전용 스캔", description: "서재를 수정하지 않고 컬렉션과 항목 수를 확인합니다." },
      { id: "generate-plan", title: "계획 만들기", description: "옮길 논문과 중복으로 보이는 항목을 모읍니다." },
      { id: "review-changes", title: "제안 확인", description: "어떤 논문이 어느 컬렉션으로 옮겨 갈지 확인합니다." },
      { id: "stop-before-apply", title: "적용 전 확인", description: "데모에서는 여기까지만 볼 수 있습니다. 서재는 바뀌지 않습니다." }
    ] },
    detail: {},
    linkLabels: { repository: "저장소" }
  },
  "arxiv-discovery": {
    ...en["arxiv-discovery"],
    cardSummary: "PDF를 받기 전에 arXiv에서 읽을 논문을 추립니다.",
    heroSummary: "초록과 저자를 읽어 보고 PaperFlow에 어떤 정보가 넘어갈지 미리 확인합니다. PDF는 필요할 때만 받습니다.",
    overview: "검색 결과는 로컬 Flask 앱이나 명령줄에서 살펴볼 수 있습니다. 결과를 열어도 파일은 내려받지 않습니다.",
    audience: "arXiv에 새로 올라오는 논문을 읽는 사람",
    primaryUse: "PDF를 받지 않고 PaperFlow로 보낼 항목을 확인합니다.",
    keyFeatures: ["최근 후보 목록", "PDF 없이 초록 읽기", "후보 상세 확인", "공개 메타데이터만 쓰는 전달 미리보기"],
    privacySummary: "데모의 논문은 가상 자료입니다. 네트워크에 접속하지 않으며 PDF나 로컬 파일 위치를 담지 않았습니다.",
    currentState: "로컬 앱에서 논문 목록과 상세 정보를 읽고 PaperFlow로 보낼 항목을 미리 볼 수 있습니다.",
    currentLimitations: ["새 패키지 구조는 아직 공개 기본 브랜치에 커밋되지 않았습니다.", "아직 모든 화면에서 밝은 테마와 어두운 테마를 확인하지 못했습니다."],
    nextMilestones: ["패키지 개편을 별도 변경으로 반영합니다.", "최종 CLI와 로컬 UI에서 다운로드 없음 동작을 확인합니다."],
    technicalNotes: ["Python과 Flask가 로컬 검토 화면을 제공합니다.", "Jinja가 목록, 상세, 전달 페이지를 표시합니다.", "공개 저장소만 연결하며 비공개 원본은 노출하지 않습니다."],
    studioRelationship: "호환성을 확인한 뒤 Studio에서 탐색 요청과 후보 전달 미리보기를 사용할 수 있습니다.",
    scenario: { title: "읽을 논문 고르기", context: "합성 VLA 후보를 확인하고 PDF 다운로드나 쓰기 전에 멈춥니다.", demoDisclosure: "제목과 저자, 날짜, 요약은 모두 합성한 설명용 메타데이터입니다.", steps: [
      { id: "discover", title: "후보 찾기", description: "PDF를 받지 않고 최근 논문 목록을 엽니다." },
      { id: "filter", title: "목록 좁히기", description: "현재 질문과 관련된 후보만 살펴봅니다." },
      { id: "inspect-candidate", title: "후보 하나 확인", description: "관심 있는 논문의 저자와 초록을 읽습니다." },
      { id: "preview-handoff", title: "PaperFlow 미리보기", description: "PaperFlow에는 공개 메타데이터만 넘어가는지 확인합니다." }
    ] },
    detail: {},
    linkLabels: { repository: "저장소" }
  },
  runshelf: {
    ...en.runshelf,
    cardSummary: "체크포인트를 옮기지 않고 실패한 실험의 기록을 찾습니다.",
    heroSummary: "실험이 멈추면 모델 가중치보다 먼저 필요한 건 실행 설정과 마지막 몇 단계의 지표입니다.",
    overview: "Mac 앱과 Python 패키지가 디스크에 있는 실험 기록을 함께 읽습니다. 큰 파일은 복사하지 않고 위치만 기록합니다.",
    audience: "로컬·원격 실험 기록을 다시 살펴보는 연구자",
    primaryUse: "실패한 실험에 쓴 코드와 설정, 결과 파일을 찾습니다.",
    keyFeatures: ["완료·실행 중·실패 상태", "설정과 소스 맥락", "일부 지표 요약", "외부 결과물 참조", "파일 기반 로컬 기록"],
    privacySummary: "화면에는 예시 실험만 표시하고 실제 파일 위치는 식별자로 바꿨습니다.",
    currentState: "Mac에서 실험 설정과 메모, 지표, 파일 위치를 확인합니다. Studio로 요약을 보내는 기능은 검토 중입니다.",
    currentLimitations: ["Studio에서 특정 실험을 바로 여는 기능은 아직 없습니다.", "배포와 앱 식별 정보 검토가 남았습니다."],
    nextMilestones: ["안정적인 선택 실행 경로를 추가합니다.", "로컬 배포 확인을 마칩니다."],
    technicalNotes: ["Python이 파일 기반 실행 모델과 CLI를 맡습니다.", "SwiftUI가 macOS 탐색 화면을 표시합니다.", "체크포인트는 복사하지 않고 참조로 남깁니다."],
    studioRelationship: "Studio는 최근 실행 요약을 보여 주고 RunShelf를 열 수 있지만 실행 색인은 소유하지 않습니다.",
    scenario: { title: "실험이 멈춘 원인 찾기", context: "원격 환경을 드러내지 않고 설명용 작업 공간의 실패 실행 하나를 살펴봅니다.", demoDisclosure: "실행 이름과 커밋, 지표, 참조 URI는 모두 정해진 설명용 데이터입니다.", steps: [
      { id: "open-runs", title: "실행 목록 열기", description: "완료, 실행 중, 실패 기록을 비교합니다." },
      { id: "filter-failed", title: "실패한 실험 선택", description: "목록에서 중단된 실험을 엽니다." },
      { id: "inspect-context", title: "실험 설정 확인", description: "설정과 설명용 소스 커밋, 일부 지표를 봅니다." },
      { id: "review-references", title: "참조 확인", description: "파일을 복사하지 않고 체크포인트의 식별자를 확인합니다." }
    ] },
    detail: {},
    linkLabels: {}
  },
  "tr-gpu-monitor": {
    ...en["tr-gpu-monitor"],
    cardSummary: "Mac에서 여러 원격 서버의 GPU 메모리 사용량을 비교합니다.",
    heroSummary: "서버가 응답을 멈추면 빈 GPU가 있는 것처럼 보일 수 있습니다. 그래서 메모리 사용량과 마지막 확인 시각을 함께 봅니다.",
    overview: "Mac 앱이 지정한 NVIDIA GPU 서버를 주기적으로 조회합니다. 기록 저장과 알림은 Mac에서 처리합니다.",
    audience: "학습 전에 원격 GPU 여유를 확인하는 사람",
    primaryUse: "학습을 시작하기 전에 서버별로 남은 GPU 메모리를 비교합니다.",
    keyFeatures: ["여러 호스트 상태 요약", "GPU 사용률·메모리 상세", "오래됨·연결 불가 상태", "로컬 알림", "인증 정보를 제외한 상태 요약"],
    privacySummary: "서버 세 대는 모두 가상입니다. SSH 설정과 사용자 이름, 인증 정보는 포함하지 않았습니다.",
    currentState: "Mac에서 서버 상태를 확인하고 기록을 저장하며 알림을 받습니다. Studio와 상태를 공유하는 기능은 검토 중입니다.",
    currentLimitations: ["전체 Xcode 개발자 디렉터리를 선택해야 완전한 로컬 Xcode 빌드를 확인할 수 있습니다.", "최종 패키지와 메뉴 막대 식별 정보 확인이 남았습니다."],
    nextMilestones: ["전체 Xcode·패키지 앱을 확인합니다.", "Studio와 정제된 상태 계약을 검토합니다."],
    technicalNotes: ["SwiftUI가 화면을 담당합니다.", "SQLite 또는 UserDefaults에 로컬 상태를 저장합니다.", "SSH 인증 정보와 자세한 프로세스는 모니터 안에 둡니다."],
    studioRelationship: "Studio는 짧은 정제 요약을 받고 모니터를 열 수 있지만 SSH 인증 정보와 전체 프로세스 인자는 받지 않습니다.",
    scenario: { title: "학습에 쓸 GPU 찾기", context: "학습에 쓸 여유를 고르기 전에 합성 호스트 세 대를 비교합니다.", demoDisclosure: "호스트 이름과 GPU 값, 경고 시간은 모두 정해진 설명용 데이터입니다.", steps: [
      { id: "check-hosts", title: "전체 상태 확인", description: "여유가 있는 서버와 메모리가 부족한 서버, 갱신이 멈춘 서버를 구분합니다." },
      { id: "spot-pressure", title: "남은 메모리 확인", description: "새 작업을 시작하기 전에 demo-gpu-02를 확인합니다." },
      { id: "compare-hosts", title: "호스트 상세 비교", description: "A100 서버 두 대의 사용률과 남은 메모리를 비교합니다." },
      { id: "review-warning", title: "오래된 상태 확인", description: "실제 연결을 시도하지 않고 연결 불가 경고를 봅니다." }
    ] },
    detail: {},
    linkLabels: {}
  },
  "codex-unlock-stale": {
    ...en["codex-unlock-stale"],
    cardSummary: "SSH 재연결 뒤에도 남은 Codex 대화 잠금을 풉니다.",
    heroSummary: "노트북을 깨우고 VS Code에 다시 연결해도 이전 확장 호스트가 Codex 대화의 잠금을 쥐고 있을 때가 있습니다.",
    overview: "Bash 스크립트가 원격 확장 호스트 목록을 보여 줍니다. 이전 프로세스와 현재 프로세스를 구분하고 진행 중인 작업이 있는지 확인한 뒤 정리합니다.",
    audience: "Linux 호스트에서 VS Code Remote SSH로 Codex를 사용하는 사람",
    primaryUse: "대화 파일을 건드리지 않고 이전 연결에 남은 잠금을 풉니다.",
    keyFeatures: ["사전 점검", "최신 호스트 보존", "활성 하위 작업 보호", "SIGTERM 우선 종료", "대화 파일 접근 없음"],
    privacySummary: "실행 중인 프로세스 정보만 확인합니다. 대화 파일은 읽거나 수정하지 않습니다.",
    currentState: "공개한 0.1.0 버전은 원격 머신의 Linux 셸에서 실행합니다.",
    currentLimitations: ["현재 OpenAI VS Code 확장 경로를 대상으로 하므로 설치 구조가 바뀌면 매처를 갱신해야 할 수 있습니다.", "공식 OpenAI 복구 기능이 아니라 범위를 좁힌 사용자 도구입니다."],
    nextMilestones: ["확장 설치 구조가 바뀌어도 매처 검사를 유지합니다.", "다른 Linux 원격 환경의 검증된 사례가 생기면 범위를 문서화합니다."],
    technicalNotes: ["Bash가 프로세스 확인과 안전한 시그널 전송을 조정합니다.", "Linux ps에서 부모 프로세스와 실행 시간, 명령 메타데이터를 읽습니다.", "VS Code Remote 확장 호스트와 Codex app-server 경로만 인식합니다."],
    studioRelationship: "Studio 연결은 계획하지 않았습니다. 터미널에서 독립적으로 실행하는 복구 명령으로 유지합니다.",
    scenario: { title: "SSH 재연결 뒤 잠금 풀기", context: "합성 확장 호스트 두 개를 확인하고 진행 중일 수 있는 작업을 보호한 뒤 오래된 잠금만 해제합니다.", demoDisclosure: "프로세스 ID와 실행 시간, 하위 명령은 합성 예시 자료이며 대화 데이터는 읽지 않습니다.", steps: [
      { id: "inspect", title: "먼저 확인", description: "사전 점검을 실행해 어느 확장 호스트를 남길지 확인합니다." },
      { id: "protect-active-work", title: "진행 중 작업 보호", description: "이전 호스트에서 작업이 진행 중이면 정리를 중단합니다." },
      { id: "release-lock", title: "잠금 해제", description: "하위 작업이 끝난 뒤 오래된 확장 호스트만 종료하고 현재 app-server 하나가 남았는지 확인합니다." }
    ] },
    detail: {},
    linkLabels: { repository: "저장소" }
  },
  contentdeck: {
    ...en.contentdeck,
    cardSummary: "자막을 보면서 영상의 짧은 구간을 반복해 듣습니다.",
    heroSummary: "짧은 대사를 다시 들을 때마다 재생 막대를 뒤로 끌 필요 없이 그 구간만 반복해 들을 수 있습니다.",
    overview: "웹과 데스크톱에서 같은 React 플레이어를 씁니다. 로컬 서비스가 미디어를 열고 외부 페이지는 셸에 접근할 수 없습니다.",
    audience: "영상을 반복해서 들으며 연습하는 사람",
    primaryUse: "자막을 보면서 원하는 구간을 반복해 듣습니다.",
    keyFeatures: ["미디어 유형 확인", "자막 표시", "전체·구간 반복", "저장한 구간 맥락", "웹·Electron 모드"],
    privacySummary: "데모용으로 만든 영상과 소리를 씁니다. 시청 기록이나 외부 영상 주소는 포함하지 않았습니다.",
    currentState: "브라우저와 Electron 앱 모두 자막을 표시하고 전체 영상이나 선택한 구간을 반복 재생합니다.",
    currentLimitations: ["패키지된 Electron 앱을 로컬에서 완전히 확인해야 합니다.", "미디어 제공 방식과 자막 메타데이터에 따라 가능한 동작이 달라집니다."],
    nextMilestones: ["패키지된 Electron 앱을 확인합니다.", "미디어를 열 수 없는 경우와 자막 사용 가능 여부를 분명히 보여 줍니다."],
    technicalNotes: ["React와 TypeScript가 재생기 상태를 공유합니다.", "Electron이 로컬 데스크톱 셸을 제공합니다.", "Vite가 웹 렌더러를 빌드하고 제한된 로컬 서비스는 Fastify를 사용합니다."],
    studioRelationship: "Studio는 검증한 미디어 URL을 ContentDeck에서 열 수 있지만 재생과 자막 상태는 ContentDeck에 남습니다.",
    scenario: { title: "짧은 대사 반복해서 듣기", context: "사용 권한이 분명한 생성 로컬 클립의 짧은 구간을 연습합니다.", demoDisclosure: "클립과 오디오, 자막, 세션 값은 모두 생성한 설명용 데이터입니다.", steps: [
      { id: "open-media", title: "미디어 열기", description: "인터넷 연결 없이 데모 영상을 엽니다." },
      { id: "confirm-subtitles", title: "자막 확인", description: "재생 중 자막 트랙이 보이는지 확인합니다." },
      { id: "select-segment", title: "16초 선택", description: "00:12–00:28 구간을 연습 범위로 정합니다." },
      { id: "repeat", title: "반복 켜기", description: "자막을 보면서 선택한 구간을 반복합니다." }
    ] },
    detail: {},
    linkLabels: { repository: "저장소" }
  }
};

export const projectStories = { en, ko } as const;
export function getProjectStory(locale: Locale, projectId: keyof typeof en): ProjectStory { return projectStories[locale][projectId]; }
