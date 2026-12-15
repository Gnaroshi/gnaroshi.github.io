import type { Locale } from "../i18n/types";

export type ApprovedMediaAsset = {
  id: string;
  width: number;
  height: number;
  widths: readonly number[];
  focalPoint: string;
  alt: Readonly<Record<Locale, string>>;
};

export const approvedMedia = {
  researchVla: {
    id: "research-vla-task",
    width: 1600,
    height: 1200,
    widths: [640, 1200, 1600],
    focalPoint: "55% 52%",
    alt: {
      en: "Generated illustration of a robot arm using a camera and a visual instruction to reach for a red block among several objects.",
      ko: "카메라와 시각 지시를 참고해 여러 물체 중 빨간 블록으로 손을 뻗는 로봇 팔을 표현한 생성 일러스트레이션."
    }
  },
  efficientExecutionEn: {
    id: "efficient-execution-en",
    width: 1600,
    height: 1200,
    widths: [640, 1200, 1600],
    focalPoint: "50% 50%",
    alt: {
      en: "Diagram comparing full recomputation with a smaller update path that reuses cached model state.",
      ko: "저장한 모델 상태를 재사용하는 작은 갱신 경로와 전체 재계산을 비교한 영문 도식."
    }
  },
  efficientExecutionKo: {
    id: "efficient-execution-ko",
    width: 1600,
    height: 1200,
    widths: [640, 1200, 1600],
    focalPoint: "50% 50%",
    alt: {
      en: "Korean diagram comparing full recomputation with a smaller update path that reuses cached model state.",
      ko: "저장한 모델 상태를 재사용하는 작은 갱신 경로와 전체 재계산을 비교한 국문 도식."
    }
  },
  researchWorkflowEn: {
    id: "research-workflow-en",
    width: 1600,
    height: 1200,
    widths: [640, 1200, 1600],
    focalPoint: "50% 50%",
    alt: {
      en: "Diagram of a research loop: read, explain from memory, check what was missed, revisit, then implement or write.",
      ko: "읽기, 기억에서 설명하기, 놓친 부분 확인, 다시 보기, 구현 또는 글쓰기로 이어지는 영문 연구 흐름 도식."
    }
  },
  researchWorkflowKo: {
    id: "research-workflow-ko",
    width: 1600,
    height: 1200,
    widths: [640, 1200, 1600],
    focalPoint: "50% 50%",
    alt: {
      en: "Korean diagram of a research loop from reading and retrieval through checking, revisiting, and concrete output.",
      ko: "읽기와 회상에서 확인, 다시 보기, 구체적인 결과물로 이어지는 국문 연구 흐름 도식."
    }
  },
} as const satisfies Record<string, ApprovedMediaAsset>;

export function getResearchMedia(areaId: string, locale: Locale): ApprovedMediaAsset {
  if (areaId === "practical-vla-systems") return approvedMedia.researchVla;
  if (areaId === "efficient-model-execution") return locale === "ko" ? approvedMedia.efficientExecutionKo : approvedMedia.efficientExecutionEn;
  return locale === "ko" ? approvedMedia.researchWorkflowKo : approvedMedia.researchWorkflowEn;
}
