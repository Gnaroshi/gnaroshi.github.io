import type { Locale } from "../../i18n/types";
import { profileFacts } from "../facts/profile";

const en = {
  name: profileFacts.englishName,
  role: "Integrated M.S./Ph.D. student",
  institution: "Ajou University",
  lab: "MMAI Lab",
  advisor: "Advisor: Prof. Jongbin Ryu",
  now: "present",
  headline: "I study how robots learn to act from vision and language.",
  introduction: "I’m a graduate student in AI at Ajou University. I work on vision-language-action models for robot manipulation, with an interest in what can be made faster without changing the behavior that matters.",
  interests: ["Robot learning", "Vision-language-action models", "Efficient inference"],
  about: "About me",
  publications: "Selected publications",
  publicationStatus: { flowvla: "Accepted", "battery-rul": "Published online" },
  paper: "Paper",
  project: "Project page",
  education: "Education & research",
  graduate: "Integrated M.S./Ph.D. in Artificial Intelligence",
  undergraduate: "B.S. in Software",
  experience: "At MMAI Lab, I evaluate manipulation policies in simulation, run multi-GPU training and inference experiments, and work with the UR5e robot and its cameras.",
  honors: "Honors",
  award: "First prize in the Research and Intensive IT Education tracks",
  awardEvent: "Fall Ajou SOFTCON",
  featuredDetail: "Learning 3D motion at training time for robot manipulation.",
  heroFigure: "UR5e setup · FlowVLA, Go et al.",
  heroLicense: "Cropped · CC BY 4.0",
  profileContents: "On this page",
  heroImageAlt: "The FlowVLA UR5e robot arm reaching over a table of dishes and manipulation objects."
};

type AcademicCopy = Omit<typeof en, "name"> & { name: string };

const ko: AcademicCopy = {
  name: profileFacts.koreanName,
  role: "인공지능 석박사통합과정",
  institution: "아주대학교",
  lab: "MMAI 연구실",
  advisor: "지도교수: 류종빈 교수",
  now: "현재",
  headline: "로봇이 시각과 언어를 바탕으로 행동을 학습하는 방법을 연구합니다.",
  introduction: "아주대학교에서 인공지능을 공부하고 있습니다. 시각·언어·행동(VLA) 모델을 로봇 조작에 적용하고, 필요한 행동은 유지하면서 추론을 더 빠르게 하는 방법에 관심이 있습니다.",
  interests: ["로봇 학습", "시각·언어·행동 모델", "효율적인 추론"],
  about: "소개 보기",
  publications: "주요 논문",
  publicationStatus: { flowvla: "채택", "battery-rul": "온라인 게재" },
  paper: "논문",
  project: "프로젝트 페이지",
  education: "학력 및 연구 경험",
  graduate: "인공지능 석박사통합과정",
  undergraduate: "소프트웨어학 학사",
  experience: "MMAI 연구실에서 시뮬레이션으로 조작 정책을 평가하고, 멀티 GPU 환경에서 학습과 추론 실험을 진행합니다. UR5e 로봇 조작 실험과 카메라 보정에도 참여했습니다.",
  honors: "수상",
  award: "연구 부문 및 IT 집중교육 부문 최우수상",
  awardEvent: "아주대학교 2학기 SOFTCON",
  featuredDetail: "학습 단계에서 3D 움직임을 익히는 로봇 조작 모델.",
  heroFigure: "UR5e 실험 환경 · FlowVLA, Go 외",
  heroLicense: "부분 발췌 · CC BY 4.0",
  profileContents: "이 페이지의 목차",
  heroImageAlt: "그릇과 조작 대상이 놓인 작업대 위로 뻗은 FlowVLA 실험용 UR5e 로봇 팔."
};

export const academicCopy: Record<Locale, AcademicCopy> = { en, ko };
