import type { ApprovedMediaAsset } from "./approvedMedia";

export type ShowcaseTheme = "light" | "dark";

export type ApprovedProjectShowcase = ApprovedMediaAsset & {
  applicationId: string;
  screenshotId: string;
  sourceRepository: string;
  sourceApplicationCommit: string;
  sourceFile: string;
  stepId: string;
  theme: ShowcaseTheme;
  usesDemoData: true;
  demoDisclosure: { en: string; ko: string };
  caption: { en: string; ko: string };
  privacyReviewed: true;
  approval: "owner-approved";
};

type Source = {
  applicationId: string;
  repository: string;
  commit: string;
  width: number;
  height: number;
  disclosure: { en: string; ko: string };
};

const sources = {
  studio: { applicationId: "gnaroshi-studio", repository: "Gnaroshi/gnaroshi-studio", commit: "e6115c90ab866adde9ed1ea2cecda178fca96cdd", width: 3200, height: 2000, disclosure: { en: "Paper titles and app activity are demo data.", ko: "논문 제목과 앱 활동은 데모용입니다." } },
  paperflow: { applicationId: "paperflow", repository: "Gnaroshi/paperflow", commit: "7c7bd013d171e2e58e0a5cee97faacd0c02ee8a8", width: 1120, height: 904, disclosure: { en: "The counts and suggested edits are demo data. No real Zotero library was opened.", ko: "항목 수와 정리 제안은 데모용입니다. 실제 Zotero 서재는 열지 않았습니다." } },
  arxiv: { applicationId: "arxiv-discovery", repository: "Gnaroshi/Arxiv-newest-paper-crawler", commit: "e48da6e1434adbeee8d6570816141d0f393a0fda", width: 3200, height: 2000, disclosure: { en: "Paper titles, authors, dates, and summaries are demo data.", ko: "논문 제목과 저자, 날짜, 요약은 데모용으로 만들었습니다." } },
  runshelf: { applicationId: "runshelf", repository: "Gnaroshi/runshelf", commit: "7657067cfeae56259a5a7a714a046d2b57308b79", width: 1180, height: 904, disclosure: { en: "Run names, revisions, metrics, and file links are demo data.", ko: "실험 이름과 버전, 지표, 파일 링크는 데모용입니다." } },
  gpu: { applicationId: "tr-gpu-monitor", repository: "Gnaroshi/tr-gpu-monitor", commit: "3a2fa8173f3bb9d09ef67be66933070e1d350adc", width: 1180, height: 904, disclosure: { en: "Server names, GPU readings, and alert times are demo data.", ko: "서버 이름과 GPU 수치, 알림 시각은 데모용입니다." } },
  unlock: { applicationId: "codex-unlock-stale", repository: "Gnaroshi/codex-unlock-stale", commit: "2a3485ba5168b52f680d2cf6996f661eb784d8b4", width: 1120, height: 760, disclosure: { en: "Process IDs, times, and commands are demo data. The tool didn’t read any conversations.", ko: "프로세스 번호와 실행 시간, 명령어는 데모용입니다. 대화 내용은 읽지 않았습니다." } },
  deck: { applicationId: "contentdeck", repository: "Gnaroshi/content-looper", commit: "5c6e2f94d1e1a18b6381ad65ee443609356426df", width: 3200, height: 2000, disclosure: { en: "The video, audio, subtitles, and session are all part of a demo.", ko: "영상과 소리, 자막, 재생 기록은 데모용으로 만들었습니다." } }
} as const satisfies Record<string, Source>;

function showcase(source: Source, screenshotId: string, stepId: string, theme: ShowcaseTheme, alt: { en: string; ko: string }, caption: { en: string; ko: string }): ApprovedProjectShowcase {
  const id = `${source.applicationId}-${screenshotId}`;
  return {
    id,
    applicationId: source.applicationId,
    screenshotId,
    sourceRepository: source.repository,
    sourceApplicationCommit: source.commit,
    sourceFile: `screenshots/${screenshotId}.png`,
    width: source.width,
    height: source.height,
    widths: [640, 960, 1200, 1600].filter((width) => width <= source.width),
    focalPoint: "50% 50%",
    alt,
    caption,
    stepId,
    theme,
    usesDemoData: true,
    demoDisclosure: source.disclosure,
    privacyReviewed: true,
    approval: "owner-approved"
  };
}

export const approvedProjectShowcases = [
  showcase(sources.studio, "managed-apps", "review-apps", "dark", { en: "Gnaroshi Studio Managed Apps overview with PaperFlow and Arxiv Discovery available.", ko: "PaperFlow와 Arxiv Discovery를 사용할 수 있다고 표시한 Gnaroshi Studio 관리 앱 개요." }, { en: "PaperFlow and Arxiv Discovery are both available.", ko: "PaperFlow와 Arxiv Discovery를 모두 쓸 수 있는 상태입니다." }),
  showcase(sources.studio, "candidate-review", "review-candidates", "dark", { en: "Gnaroshi Studio review list with three demo VLA paper candidates.", ko: "데모 VLA 논문 후보 세 개를 보여 주는 Gnaroshi Studio 검토 목록." }, { en: "Three VLA papers on the shortlist.", ko: "목록에 올린 VLA 논문 세 편입니다." }),
  showcase(sources.studio, "handoff-preview", "preview-handoff", "dark", { en: "Gnaroshi Studio PaperFlow handoff and local checkpoint preview before commit or publication.", ko: "커밋이나 발행 전 Gnaroshi Studio의 PaperFlow 전달 및 로컬 체크포인트 미리보기." }, { en: "The fields PaperFlow would receive and the changes to save locally.", ko: "PaperFlow에 보낼 항목과 로컬에 저장할 변경 사항입니다." }),
  showcase(sources.studio, "managed-apps-light", "review-apps", "light", { en: "Light-theme Gnaroshi Studio Managed Apps overview.", ko: "라이트 테마의 Gnaroshi Studio 관리 앱 개요." }, { en: "Connected apps in light mode.", ko: "라이트 모드에서 본 연결 앱 목록입니다." }),

  showcase(sources.paperflow, "scan-summary", "scan-library", "dark", { en: "PaperFlow read-only scan summary with zero Zotero writes.", ko: "Zotero 쓰기 0회를 표시한 PaperFlow 읽기 전용 스캔 요약." }, { en: "A read-only scan of the Zotero library.", ko: "Zotero 서재를 읽기 전용으로 살펴본 결과입니다." }),
  showcase(sources.paperflow, "plan-review", "generate-plan", "dark", { en: "PaperFlow plan with proposed collection moves and duplicate review.", ko: "컬렉션 이동 제안과 중복 검토를 보여 주는 PaperFlow 계획." }, { en: "Proposed moves and possible duplicates. Nothing has changed yet.", ko: "옮길 논문과 중복 후보입니다. 아직 서재에는 반영하지 않았습니다." }),
  showcase(sources.paperflow, "apply-boundary", "stop-before-apply", "dark", { en: "PaperFlow apply control disabled in showcase mode before any Zotero write.", ko: "Zotero 쓰기 전 쇼케이스 모드에서 적용 기능이 비활성화된 PaperFlow 화면." }, { en: "The demo stops before writing to Zotero.", ko: "데모에서는 Zotero에 변경 사항을 적용할 수 없습니다." }),
  showcase(sources.paperflow, "scan-summary-light", "scan-library", "light", { en: "Light-theme PaperFlow library scan summary.", ko: "라이트 테마의 PaperFlow 라이브러리 스캔 요약." }, { en: "Scan results in light mode.", ko: "라이트 모드에서 본 서재 목록입니다." }),

  showcase(sources.arxiv, "discovery-list", "discover", "dark", { en: "Arxiv Discovery list of demo VLA candidates in no-download mode.", ko: "다운로드 없는 모드에서 데모 VLA 후보를 보여 주는 Arxiv Discovery 목록." }, { en: "Recent papers, listed without downloading the PDFs.", ko: "PDF를 받지 않고 모은 최근 논문 목록입니다." }),
  showcase(sources.arxiv, "candidate-detail", "inspect-candidate", "dark", { en: "Arxiv Discovery candidate detail with reviewed metadata and PDF download disabled.", ko: "메타데이터를 검토하고 PDF 다운로드는 끈 Arxiv Discovery 후보 상세 화면." }, { en: "Paper details with downloads turned off.", ko: "다운로드를 끈 상태에서 논문 정보를 확인합니다." }),
  showcase(sources.arxiv, "handoff-preview", "preview-handoff", "dark", { en: "Arxiv Discovery PaperFlow handoff preview containing public metadata and no PDF.", ko: "공개 메타데이터만 있고 PDF는 없는 Arxiv Discovery의 PaperFlow 전달 미리보기." }, { en: "Only public paper details go to PaperFlow.", ko: "PaperFlow로 보낼 논문 공개 정보입니다." }),
  showcase(sources.arxiv, "discovery-list-light", "discover", "light", { en: "Light-theme Arxiv Discovery candidate list.", ko: "라이트 테마의 Arxiv Discovery 후보 목록." }, { en: "The shortlist in light mode.", ko: "라이트 모드에서 본 논문 후보입니다." }),

  showcase(sources.runshelf, "run-list", "open-runs", "dark", { en: "RunShelf list of completed, failed, and running demo records.", ko: "완료, 실패, 실행 중인 데모 기록을 보여 주는 RunShelf 목록." }, { en: "Recent runs and their status.", ko: "최근 실험이 어디까지 진행됐는지 비교합니다." }),
  showcase(sources.runshelf, "failed-run", "inspect-context", "dark", { en: "RunShelf failed demo run with configuration, source context, and selected metrics.", ko: "설정과 소스 맥락, 일부 지표를 보여 주는 RunShelf 실패 데모 실행." }, { en: "Settings and logs for the failed run.", ko: "중단된 실험의 설정과 기록입니다." }),
  showcase(sources.runshelf, "artifact-references", "review-references", "dark", { en: "RunShelf artifact references without copied checkpoints or remote paths.", ko: "복사한 체크포인트나 원격 경로 없이 참조만 보여 주는 RunShelf 화면." }, { en: "Links to run files, with the originals left in place.", ko: "원본을 옮기지 않고 실험 파일 위치만 기록합니다." }),
  showcase(sources.runshelf, "run-list-light", "open-runs", "light", { en: "Light-theme RunShelf run list.", ko: "라이트 테마의 RunShelf 실행 목록." }, { en: "Recent runs in light mode.", ko: "라이트 모드에서 본 실험 목록입니다." }),

  showcase(sources.gpu, "host-overview", "check-hosts", "dark", { en: "TR GPU Monitor overview of available, high-memory, and stale demo hosts.", ko: "사용 가능, 메모리 사용 높음, 오래됨 상태의 데모 호스트를 보여 주는 TR GPU Monitor 개요." }, { en: "GPU availability across three servers.", ko: "서버 세 대에서 사용 가능한 GPU를 확인합니다." }),
  showcase(sources.gpu, "gpu-detail", "compare-hosts", "dark", { en: "TR GPU Monitor comparison of two demo A100 hosts.", ko: "데모 A100 호스트 두 대를 비교하는 TR GPU Monitor 상세 화면." }, { en: "GPU load and memory use by server.", ko: "서버별 GPU 사용률과 메모리 사용량을 비교합니다." }),
  showcase(sources.gpu, "warning-state", "review-warning", "dark", { en: "TR GPU Monitor stale warning for a demo host with retry disabled.", ko: "재시도를 끈 데모 호스트의 오래된 상태 경고를 보여 주는 TR GPU Monitor." }, { en: "A warning flags a server that stopped reporting.", ko: "정보 갱신이 멈춘 서버에 경고가 표시됩니다." }),
  showcase(sources.gpu, "host-overview-light", "check-hosts", "light", { en: "Light-theme TR GPU Monitor host overview.", ko: "라이트 테마의 TR GPU Monitor 호스트 개요." }, { en: "Servers in light mode.", ko: "라이트 모드에서 본 서버 목록입니다." }),

  showcase(sources.unlock, "inspect", "inspect", "dark", { en: "codex-unlock-stale dry run keeping the newest extension host and identifying one stale duplicate.", ko: "최신 확장 호스트를 남기고 오래된 중복 호스트 하나를 찾은 codex-unlock-stale 사전 점검 화면." }, { en: "A dry run shows which host would stop and which would stay open.", ko: "미리 실행해 어느 호스트를 종료하고 어느 호스트를 남길지 확인합니다." }),
  showcase(sources.unlock, "protect-active-work", "protect-active-work", "dark", { en: "codex-unlock-stale refusing to terminate a host with a synthetic active command child.", ko: "합성 활성 하위 명령이 있는 호스트 종료를 거부한 codex-unlock-stale 화면." }, { en: "Cleanup stops if a command may still be running.", ko: "명령이 아직 실행 중일 수 있으면 정리를 멈춥니다." }),
  showcase(sources.unlock, "release-lock", "release-lock", "dark", { en: "codex-unlock-stale terminating only the stale extension host and preserving session files.", ko: "오래된 확장 호스트만 종료하고 세션 파일을 보존한 codex-unlock-stale 화면." }, { en: "The lock is gone. Conversation files are unchanged.", ko: "잠금만 해제하고 대화 파일은 그대로 둡니다." }),
  showcase(sources.unlock, "inspect-light", "inspect", "light", { en: "Light-theme codex-unlock-stale dry run.", ko: "라이트 테마의 codex-unlock-stale 사전 점검 화면." }, { en: "Dry run in light mode.", ko: "라이트 모드에서 본 사전 점검 결과입니다." }),

  showcase(sources.deck, "loaded-player", "open-media", "dark", { en: "ContentDeck loaded with a generated local clip and visible subtitles.", ko: "생성한 로컬 클립과 자막을 표시한 ContentDeck 재생 화면." }, { en: "A local clip with subtitles.", ko: "자막을 켠 로컬 영상입니다." }),
  showcase(sources.deck, "segment-selection", "select-segment", "dark", { en: "ContentDeck with a 16-second segment selected from a local test clip.", ko: "로컬 테스트 클립에서 16초 구간을 선택한 ContentDeck 화면." }, { en: "Start and end points for one short passage.", ko: "반복해서 들을 구간의 시작점과 끝점입니다." }),
  showcase(sources.deck, "active-loop", "repeat", "dark", { en: "ContentDeck repeating a selected segment with subtitles enabled.", ko: "자막을 켜고 선택 구간을 반복하는 ContentDeck 화면." }, { en: "The selected passage loops with subtitles on.", ko: "자막을 보면서 선택한 구간을 반복합니다." }),
  showcase(sources.deck, "active-loop-light", "repeat", "light", { en: "Light-theme ContentDeck with a selected segment repeating.", ko: "선택한 구간을 반복하는 라이트 테마 ContentDeck 화면." }, { en: "Loop playback in light mode.", ko: "라이트 모드에서 구간을 반복 재생합니다." })
] as const satisfies readonly ApprovedProjectShowcase[];

export function getApprovedProjectShowcase(id: string): ApprovedProjectShowcase | undefined {
  return approvedProjectShowcases.find((item) => item.id === id);
}

export function getProjectShowcases(applicationId: string, theme: ShowcaseTheme = "dark"): ApprovedProjectShowcase[] {
  return approvedProjectShowcases.filter((item) => item.applicationId === applicationId && item.theme === theme);
}
